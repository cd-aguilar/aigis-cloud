# Seguridad

Este proyecto sigue prácticas básicas de seguridad: sin secrets en el repo, dependencias
revisadas, CI ejecuta análisis estático si corresponde.

## Estado de dependencias (npm audit)

Estado al 2026-12-13, después de `npm audit fix` (sin `--force`): **0 altas o críticas,
5 moderadas aceptadas.** `npm audit --audit-level=high` pasa, que es lo que exige el CI.
Dependabot abre PRs semanales para npm y GitHub Actions.

- **`ws` (alta, GHSA-37g9-w4hg-h9qr, DoS por respuestas pong sin límite): resuelta.** Venía por
  `wrangler`, `miniflare` y `@cloudflare/vite-plugin` (herramientas de build/dev). `npm audit fix`
  la subió a 8.23.1 actualizando esas herramientas dentro de sus rangos (wrangler 4.173,
  `@cloudflare/vite-plugin` 1.72, y de paso Astro 7.5.1 y `@astrojs/cloudflare` 14.4.11).
- **`css-what` 7.0.0 (5 moderadas: GHSA-4x64-245j-54h4, GHSA-2xp8-p559-r942,
  GHSA-9j36-46c5-8qff): aceptadas.** La cadena es `astro` → `svgo` → `css-select` →
  `css-what`, y se usa solo en el build para optimizar SVG. No llega al Worker ni al
  navegador (verificado: nada de `svgo`/`css-what` en `dist/`), y en el build solo procesa SVG
  propios del repo, no entrada de usuarios. El único "fix" que ofrece npm es
  `npm audit fix --force`, que bajaría Astro a 5.x: peor que el riesgo. Revisar cuando `svgo`
  publique una versión con `css-what` corregido.

`package.json` tiene un `overrides` de `path-to-regexp` a 6.3.0. Se agregó por la versión con
ReDoS que fijaba `@vercel/routing-utils` (ADR-0005); Vercel ya no está en el árbol y hoy el
override aplica a la copia que trae `wrangler` (solo build/dev). Evaluar quitarlo verificando
que `npm audit` siga limpio sin él.

## Superficie expuesta

- Sitio prerenderizado. La única ruta on-demand es `POST /api/contact`.
- `/api/contact` valida origen, `Content-Type`, longitudes y formato de email, tiene un
  honeypot y **rate limiting de 5 envíos por minuto y por IP** (binding `CONTACT_RATE_LIMITER`,
  Rate Limiting API de Workers), aplicado antes de tocar la base. Supera el límite → 429
  con `Retry-After`. **Es aproximado**: frena ráfagas de una misma conexión, pero en la prueba
  del 2026-12-29 en `workers.dev`, abriendo una conexión nueva por envío, pasaron 21 de 25.
  Para un tope firme hace falta Turnstile o una regla de WAF en el dominio.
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
Abrir un issue privado o contactar a cda.admin@aigis-cloud.com. No publicar detalles de
explotación en issues públicos.
