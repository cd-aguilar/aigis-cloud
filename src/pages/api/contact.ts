import type { APIRoute } from 'astro';
// Los bindings y secrets del Worker se leen por aquí; en local los provee `.dev.vars`.
import { env as workerEnv } from 'cloudflare:workers';

// Única ruta dinámica del sitio (ver docs/ADR/0008-contact-form-d1.md).
export const prerender = false;

const MAX_BODY_BYTES = 16_384;
const MAX_NAME = 200;
const MAX_EMAIL = 200;
const MAX_MESSAGE = 5000;

// Rate Limiting API de Workers (binding `CONTACT_RATE_LIMITER` en wrangler.jsonc).
interface RateLimiter {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

// Subconjunto de la API de D1 que usa este endpoint (binding `CONTACT_DB`).
interface ContactDatabase {
  prepare(query: string): { bind(...values: string[]): { run(): Promise<unknown> } };
}

// Email Service de Cloudflare: solo puede enviar a direcciones verificadas de la cuenta.
interface EmailSender {
  send(message: { from: string; to: string; subject: string; text: string }): Promise<unknown>;
}

interface RuntimeEnv {
  CONTACT_DB?: ContactDatabase;
  CONTACT_RATE_LIMITER?: RateLimiter;
  NOTIFY_EMAIL?: EmailSender;
  // Dirección que recibe los avisos. Es un secret para no publicarla en el repo.
  NOTIFY_TO?: string;
}

const env = workerEnv as unknown as RuntimeEnv;

function json(body: Record<string, unknown>, status: number, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers },
  });
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isAllowedOrigin(origin: string | null, requestHost: string): boolean {
  if (!origin) return false;
  try {
    const host = new URL(origin).host;
    // Mismo host que la request: cubre producción y localhost.
    return host === requestHost || host === 'www.aigis-cloud.com';
  } catch {
    return false;
  }
}

// Lee el cuerpo por partes y corta apenas supera el límite. `null` = demasiado grande.
async function readBody(request: Request, maxBytes: number): Promise<string | null> {
  if (Number(request.headers.get('content-length') ?? 0) > maxBytes) return null;
  if (!request.body) return '';
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(bytes);
}

// Aviso sin datos del visitante: el contenido se lee en D1.
async function notify(): Promise<void> {
  if (!env.NOTIFY_EMAIL || !env.NOTIFY_TO) return;
  try {
    await env.NOTIFY_EMAIL.send({
      from: 'contacto@aigis-cloud.com',
      to: env.NOTIFY_TO,
      subject: 'Nuevo mensaje en aigis-cloud.com',
      text: 'Llegó un mensaje por el formulario de contacto.\n\nPara leerlo: panel de Cloudflare, D1, base aigis-contact, tabla contact_submissions.\n',
    });
  } catch (err) {
    // El mensaje ya está guardado: que falle el aviso no es un error para el visitante.
    console.error('notify failed', err instanceof Error ? err.message : 'unknown error');
  }
}

export const POST: APIRoute = async ({ request, locals }) => {
  // Los navegadores mandan Origin en todo POST hecho con fetch: si falta, no es el formulario.
  if (!isAllowedOrigin(request.headers.get('origin'), new URL(request.url).host)) {
    return json({ error: 'Origin not allowed' }, 403);
  }
  const contentType = (request.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase();
  if (contentType !== 'application/json') {
    return json({ error: 'Content-Type must be application/json' }, 415);
  }

  // Falla cerrado: sin limitador no se aceptan envíos, salvo en desarrollo.
  const limiter = env.CONTACT_RATE_LIMITER;
  if (limiter) {
    const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
    const { success } = await limiter.limit({ key: `contact:${ip}` });
    if (!success) return json({ error: 'Too many messages. Please try again in a minute.' }, 429, { 'Retry-After': '60' });
  } else if (!import.meta.env.DEV) {
    console.error('Falta el binding CONTACT_RATE_LIMITER');
    return json({ error: 'Contact form is temporarily unavailable' }, 503);
  }

  const raw = await readBody(request, MAX_BODY_BYTES);
  if (raw === null) return json({ error: 'Message is too large' }, 413);

  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return json({ error: 'Invalid JSON body' }, 400);
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    return json({ error: 'Invalid request body' }, 400);
  }

  const fields = data as Record<string, unknown>;
  // Honeypot: un humano nunca completa este campo. Respuesta "ok" falsa para no delatarlo.
  if (fields.company) return json({ ok: true }, 200);

  if (typeof fields.name !== 'string' || typeof fields.email !== 'string' || typeof fields.message !== 'string') {
    return json({ error: 'Name, email and message are required' }, 400);
  }
  const name = fields.name.trim();
  const email = fields.email.trim();
  const message = fields.message.trim();
  if (!name || !email || !message) return json({ error: 'Name, email and message are required' }, 400);
  if (name.length > MAX_NAME || email.length > MAX_EMAIL || message.length > MAX_MESSAGE) {
    return json({ error: 'One of the fields is too long' }, 400);
  }
  if (!isValidEmail(email)) return json({ error: 'Please enter a valid email address' }, 400);

  const db = env.CONTACT_DB;
  if (!db) {
    console.error('Falta el binding CONTACT_DB (D1)');
    return json({ error: 'Contact form is temporarily unavailable' }, 503);
  }

  try {
    // Parámetros enlazados: los datos del visitante nunca se concatenan al SQL.
    await db
      .prepare('INSERT INTO contact_submissions (name, email, message) VALUES (?1, ?2, ?3)')
      .bind(name, email, message)
      .run();
  } catch (err) {
    // Solo el mensaje del error: no registrar los datos personales del envío.
    console.error('D1 insert failed', err instanceof Error ? err.message : 'unknown error');
    return json({ error: 'Contact form is temporarily unavailable' }, 502);
  }

  const cfContext = (locals as { cfContext?: { waitUntil(p: Promise<unknown>): void } }).cfContext;
  if (cfContext) cfContext.waitUntil(notify());
  else await notify();

  return json({ ok: true }, 200);
};
