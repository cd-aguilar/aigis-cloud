# Seguridad

Este proyecto sigue prácticas básicas de seguridad: sin secrets en el repo, dependencias
revisadas, CI ejecuta análisis estático si corresponde.

## Estado de dependencias (npm audit)

`npm audit` reporta **0 vulnerabilidades** desde la migración a Astro 7 + `@astrojs/vercel`
(2026-11-15, ver `docs/ADR/0007-hosting-cloudflare-workers.md`). El CI falla si aparece alguna de
severidad alta o crítica (`npm audit --audit-level=high`) y Dependabot abre PRs semanales
para npm y GitHub Actions.

`package.json` tiene un `overrides` de `path-to-regexp` a 6.3.0 (ReDoS en la versión que fija
`@vercel/routing-utils`, usada solo en build). Quitarlo cuando el adapter la actualice.

## Superficie expuesta

- Sitio prerenderizado. La única ruta on-demand es `POST /api/contact`.
- `/api/contact` valida origen, `Content-Type`, longitudes y formato de email, tiene un
  honeypot y **rate limiting de 5 envíos por minuto y por IP** (binding `CONTACT_RATE_LIMITER`,
  Rate Limiting API de Workers), aplicado antes de llamar a InsForge. Supera el límite → 429
  con `Retry-After`.
- El endpoint usa la Service Key de InsForge, que tiene más permisos que los necesarios.
  Pendiente: reemplazarla por una clave limitada a `INSERT` en `contact_submissions`.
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
Abrir un issue privado o contactar a cda.admin@aigis-cloud.com. No publicar detalles de
explotación en issues públicos.
