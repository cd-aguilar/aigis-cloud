# PROJECT.md — Contexto para IA

> **Nota 2026-11-15:** las secciones sobre Cloudflare Workers / hosting dual de este documento quedaron
> desactualizadas. Hosting único en Vercel: ver `docs/ADR/0005-single-hosting-vercel.md`.

> Leer este archivo primero, completo, antes de proponer cambios o explorar el repo.
> Si existe `AI/GlobalContext.md` en el workspace raíz (perfil, objetivos de carrera,
> stack general, convenciones), leerlo también — no lo repitas acá, solo referencialo.
> Cómo correr y testear el proyecto está en `package.json` (scripts npm) — no lo derives del código.

## Objetivo
Sitio profesional en `aigis-cloud.com`: marca personal de César Darío Aguilar como AI
Engineer con orientación a Cybersecurity Blue Team. Portafolio, blog técnico, laboratorios
de IA/HTB, certificaciones, CV y contacto. Integrado con GitHub (`cd-aguilar`) y LinkedIn.

## Alcance
Home, Portafolio (proyectos desde `src/content/proyectos`), Blog técnico (`src/content/blog`),
Servicios (futura consultora), Certificaciones, CV, Contacto. Las páginas "AI Lab" y "Blue
Team Lab" (contenido genérico, sin writeups reales) se retiraron del sitio el 2026-08-12.

## Arquitectura
Sitio Astro (`output: "hybrid"`) con contenido de proyectos y posts en Markdown mediante
content collections (`src/content/config.ts`). Desde 2026-07-28 tiene **una única página no
prerenderizada**: `src/pages/api/contact.ts` (`prerender = false`), el endpoint del
formulario de contacto — ver ADR-0003. Todo el resto del sitio sigue siendo 100% estático.
Desde 2026-07-25 se construye y despliega en **dos hosts** desde el mismo repo/rama `main`
(ver ADR-0002):
- **`aigis-cloud.com`** (raíz) → Cloudflare Workers, vía adapter `@astrojs/cloudflare` +
  `wrangler.jsonc`. Deploy automático por Git integration en cada push.
- **`www.aigis-cloud.com`** → Vercel, sin cambios respecto a la config original.

Ver `docs/architecture/` para diagramas si se agregan a futuro.

## Decisiones clave
- **Astro + Tailwind CSS** — elegido por velocidad de build, cero JS por defecto, curva de
  aprendizaje baja y encaje natural con contenido en Markdown (reutilizable desde el
  "segundo cerebro" en Obsidian).
- **Hosting dual: Cloudflare Workers (raíz) + Vercel (`www`)** — el dominio raíz se movió a
  Cloudflare Workers el 2026-07-25 al configurar seguridad del dominio (SSL Full Strict,
  HSTS, WAF, Bot Fight Mode) en una sesión aparte; `www` se dejó en Vercel sin motivo para
  migrarlo. Detalle completo, alternativas consideradas y consecuencias en
  `docs/ADR/0002-dual-hosting-cloudflare-vercel.md`.
- Se descartó Next.js para esta primera versión: no hay necesidad de backend/API routes
  todavía: los demos de IA/RAG viven en sus propios repos (`rag-api-cloud`,
  `local-rag-second-brain`) y se enlazan desde el portafolio en vez de embeberse.
- Se removió la integración `@astrojs/sitemap` (rompía el build en esta versión); reintentar
  más adelante si aporta valor SEO real.
- **Formulario de contacto real vía InsForge** (Postgres + REST API), como única excepción
  SSR del sitio — ver `docs/ADR/0003-insforge-contact-form.md`. Elegido sobre Formspree
  porque `PRODUCT.md` exige digest diario (no un email por submission), y Formspree no
  soporta eso nativamente.
- **Retención de los envíos del formulario: 12 meses** (2026-12-13). `/contact` avisa debajo
  del botón que nombre, email y mensaje se guardan en InsForge (región US) solo para responder,
  y se conservan hasta 12 meses ("keep them for up to 12 months"). Hoy el borrado no está
  automatizado: es una tarea pendiente de la fase 2 del digest (ADR-0003), ver TODO.md. Hasta
  entonces, los envíos con más de 12 meses hay que borrarlos a mano para cumplir el aviso.
- **Secrets del proyecto gestionados en Infisical** (fuente de verdad). Cloudflare Workers
  no lee Infisical directamente: cada secret (ej. `INSFORGE_SERVICE_KEY`) se replica a mano
  como Cloudflare Secret (Workers & Pages → Settings → Variables and secrets) y en
  `.dev.vars` local (gitignoreado) para desarrollo — ver TODO.md para el paso a paso vigente.
- **Blog automatizado vía GitOps, en Fase 2 de un AI Content Engine más amplio** (proyecto
  `aigis-content-engine`, 05-Automatizacion-n8n/). Backend del pipeline: **InsForge**
  (no Supabase — se extiende el que ya está en producción para el contacto). Cuando se
  implemente: `Content Asset aprobado → Markdown/MDX → Git branch → PR → CI → merge → Astro
  build`, nunca push directo a `main`. Sitio sigue 100% estático, sin SSR nuevo. **Fuera del
  MVP del proyecto** (que es solo LinkedIn) — ver
  `docs/ADR/0004-blog-automation-insforge-gitops.md`.
- **Fuentes alojadas en el propio sitio con `@fontsource/inter` y `@fontsource/jetbrains-mono`**
  (2026-12-13). Antes Inter y JetBrains Mono se cargaban desde Google Fonts, y cada visita le
  mandaba la IP del visitante a Google. Los paquetes solo aportan CSS y archivos woff2/woff,
  sin código en runtime: se importan en `Base.astro` solo los pesos usados (Inter 400–800,
  JetBrains Mono 400–500) y solo el subset latin, y Astro los empaqueta en `/_astro/`. Con
  esto la CSP ya no necesita `fonts.googleapis.com` ni `fonts.gstatic.com`.
- Ver `docs/ADR/` para decisiones mayores futuras.

## Restricciones
- Técnicas: sitio estático, sin backend — **excepto** el endpoint del formulario de contacto
  (`src/pages/api/contact.ts`, ver ADR-0003), única función SSR del sitio. Node 20+.
- De tiempo: proyecto secundario, no bloquea objetivos de certificación/empleo.
- De presupuesto: free/open source — Astro, Tailwind y Vercel free tier; dominio ya comprado.

## Roadmap
- [x] Elegir stack (Astro + Tailwind, estático) y estructura de secciones
- [x] Scaffold funcional con build verificado (`npm run build`)
- [x] Dominio `aigis-cloud.com` conectado en Vercel (DNS en Hostinger, SSL activo)
- [x] Sitio traducido a inglés (rutas, nav, contenido, README)
- [ ] Contenido real: CV en PDF (`public/resume.pdf`), bio definitiva, foto/logo
- [ ] Autorizar conector de GitHub (OAuth pendiente) para automatizar sync de proyectos
- [x] Formulario de contacto real — implementado vía InsForge (ver ADR-0003); falta el paso
      manual de crear la tabla y cargar los secrets (ver TODO.md), y el digest diario (fase 2)
- [ ] Integrar con GitHub/LinkedIn para reforzar la marca profesional (ver TODO.md)

## Pendientes
Ver TODO.md

## Tecnologías
Astro 4, Tailwind CSS 3, TypeScript (strict), Markdown content collections. Hosting:
Cloudflare Workers (`@astrojs/cloudflare`, `wrangler`) para el dominio raíz, Vercel para
`www`. Backend del formulario de contacto: InsForge (Postgres + REST API), ver ADR-0003.

## Reglas del proyecto
- Estilo de código: componentes `.astro`, Tailwind utility classes, TypeScript strict.
- Convenciones de commits: Conventional Commits (feat:, fix:, docs:, chore:)
- CI corre en cada push/PR (ver .github/workflows/ci.yml: `npm install && npm run build`) —
  no romper el pipeline.
- Qué no tocar sin preguntar: no publicar el sitio en producción sin revisión de contenido
  (CV, datos de contacto).
