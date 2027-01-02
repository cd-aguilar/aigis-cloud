# Seguridad

Este proyecto sigue prácticas básicas de seguridad: sin secrets en el repo, dependencias
revisadas, CI ejecuta análisis estático si corresponde.

## Estado de dependencias (npm audit)

Al 2027-01-01: **0 vulnerabilidades.** `package.json` fuerza con `overrides` las versiones
corregidas de `ws`, `domutils` y `css-what`, que llegan solo por herramientas de build
(wrangler/miniflare y `astro` → `svgo`). Quitar cada override cuando esos paquetes las traigan.
Lo mismo para `path-to-regexp` 6.3.0. El CI exige `npm audit --audit-level=high` y Dependabot abre
PRs semanales.

## Superficie expuesta

- Sitio prerenderizado. La única ruta on-demand es `POST /api/contact`.
- `/api/contact` exige `Origin` propio y `application/json`, lee como máximo 16 KB cortando la
  lectura al superarlos, valida tipos, longitudes y email, tiene un honeypot y un límite de 5 envíos
  por minuto e IP. Si falta el limitador, responde 503. El límite es aproximado por diseño del
  proveedor: para un control más firme falta Turnstile.
- Un cron diario borra los envíos con más de 12 meses (`src/worker.ts`).
- Cada envío genera un aviso por correo sin datos del visitante. El destinatario está en el secret
  `NOTIFY_TO`.
- Los envíos se guardan en Cloudflare D1 por binding, sin claves (ADR-0008). El endpoint usa
  parámetros enlazados y no escribe datos del visitante en los logs.
- **CSP aplicada (modo bloqueo) desde 2026-12-13.** La genera Astro (`security.csp` en
  `astro.config.mjs`) como `<meta http-equiv="content-security-policy">` en cada página:
  - `script-src`: `'self'`, la ruta exacta del widget
    (`https://unpkg.com/@elevenlabs/convai-widget-embed@0.26.0/`) y los hashes SHA-256 de cada
    script que Astro empaqueta o inlinea. **Sin `'unsafe-inline'`.**
  - `style-src` mantiene `'unsafe-inline'`: el widget inyecta estilos inline, y Shiki también los
    usaría si un post del blog tuviera bloques de código. Con `'unsafe-inline'` Astro no emite
    hashes de estilos (si los emitiera, el navegador ignoraría `'unsafe-inline'`).
  - Un `<meta>` no puede declarar `frame-ancestors`, así que esa directiva sola se envía como
    cabecera `Content-Security-Policy` en `public/_headers` (junto con `X-Frame-Options: DENY`).
  - Verificado con `npm run preview` en Chrome: home, `/contact`, `/portfolio`, `/blog`,
    `/resume`, `/services`, `/certifications` y el widget cargado tras el clic, con cero
    violaciones; y un script inline inyectado o un script de otro paquete de unpkg quedan
    bloqueados. No probado: una llamada de voz completa con el widget.
  - Limitaciones de la CSP de Astro: no admite `<ClientRouter />` (no se usa) y la política
    no existe en `astro dev`; probar cambios con `npm run build` + `npm run preview`.
- El widget de ElevenLabs **no se carga hasta que el visitante hace clic** en "Ask my AI about my
  work" (`src/components/AiAssistant.astro`): antes de eso la página no hace ningún request a
  unpkg ni a ElevenLabs. Se inyecta con versión fija y SRI. Para actualizarlo:
  `npm pack @elevenlabs/convai-widget-embed@<versión>`, extraer `dist/index.js`, calcular
  `openssl dgst -sha384 -binary dist/index.js | openssl base64 -A`, y cambiar versión y hash
  en `AiAssistant.astro` **y** la ruta de `script-src` en `astro.config.mjs`.
- Fuentes alojadas en el propio sitio (`@fontsource`): ningún request a Google Fonts.

## Reportar una vulnerabilidad
Usar el reporte privado de GitHub (pestaña Security → Report a vulnerability) o escribir a
cda.admin@aigis-cloud.com. Alcance y condiciones en https://www.aigis-cloud.com/security/.
No abrir issues públicos.
