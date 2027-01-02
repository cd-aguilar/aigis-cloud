# Changelog

## [Unreleased]
- **Licencia (2027-01-02).** Apache-2.0 para el código; contenido, CV e imágenes quedan excluidos (ver README).
- **Correcciones de auditoría (2027-01-01).**
  - Formulario: `Origin` obligatorio, tipos validados, máximo 16 KB, cierre si falta el limitador,
    aviso por correo sin datos del visitante y borrado diario a los 12 meses (`src/worker.ts`).
  - Dependencias: 0 vulnerabilidades. Sin copia en `workers.dev` ni despliegues de Vercel.
  - Páginas nuevas: `/about`, `/security` y `/subprocessors`. `/privacy` suma la leyenda de la AAIP,
    el posible uso de conversaciones por ElevenLabs y el plazo de los registros.
  - Proyectos con estado, limitaciones y evidencia obligatorios. `/services` sale del menú.
  - Contraste y desborde en celulares.
- **SEO (2027-01-01).** URL canónica, Open Graph con imagen (`public/og.png`), datos estructurados
  (Person, WebSite, BlogPosting, CreativeWork), `sitemap.xml`, descripciones propias por página y
  enlaces internos con barra final.
- **Producción en Cloudflare Workers (2027-01-01, ADR-0007).** `www` y la raíz los sirve el Worker;
  los dominios quedan declarados en `wrangler.jsonc`.
- Actualizados el inicio, `/resume` y el CV (2027-01-01).
- **Página de privacidad (2027-01-01).** Nueva `/privacy`: datos del formulario, correo, asistente
  de voz, datos técnicos, plazos y derechos (Ley 25.326). Enlazada desde el pie, `/contact` y el
  asistente, que ahora avisa que la conversación puede grabarse.
- **Formulario de contacto en Cloudflare D1 (2026-12-29, ADR-0008).** `/api/contact` guarda los
  envíos en D1 (binding `CONTACT_DB`, esquema en `migrations/`) en lugar de InsForge, que estaba
  pausado. El sitio deja de necesitar claves. Base `aigis-contact` creada y formulario probado
  de punta a punta en `aigis-cloud.cdario-a.workers.dev`; el dominio sigue en Vercel.
- **`npm audit fix` (2026-12-13).** Resuelve las 4 vulnerabilidades altas de `ws` (herramientas
  de build/dev de Cloudflare) actualizando el árbol dentro de los rangos de `package.json`:
  wrangler 4.173, `@cloudflare/vite-plugin` 1.72, Astro 7.5.1, `@astrojs/cloudflare` 14.4.11.
  `npm audit --audit-level=high` vuelve a pasar; quedan 5 moderadas de `css-what` (solo build),
  aceptadas y documentadas en SECURITY.md. Build, preview y CSP verificados de nuevo.
- **Privacidad y seguridad del sitio (2026-12-13).** Inter y JetBrains Mono pasan a alojarse en el
  propio sitio con `@fontsource` (solo los pesos usados y el subset latin): las visitas ya no le
  mandan la IP a Google. El widget de ElevenLabs se reemplaza por un botón propio ("Ask my AI about
  my work", con aviso de que ElevenLabs procesa voz y texto) que inyecta el script y el elemento
  recién al hacer clic; antes de eso la página no hace requests a terceros. La CSP pasa a la
  implementación nativa de Astro (`security.csp`): `<meta>` por página con hashes SHA-256,
  `script-src` sin `'unsafe-inline'` y limitado a
  `https://unpkg.com/@elevenlabs/convai-widget-embed@0.26.0/`, **aplicada en modo bloqueo**;
  `frame-ancestors` queda como cabecera en `public/_headers`. Verificado en Chrome con
  `npm run preview`: cero violaciones en 7 páginas y con el widget cargado, y bloqueo comprobado
  de scripts inline y de otros paquetes de unpkg. README.md y SECURITY.md usan
  `cda.admin@aigis-cloud.com` en lugar del Gmail personal. `/contact` muestra un aviso de
  privacidad (InsForge, US, se conservan hasta 12 meses).
- package-lock.json sincronizado tras la migración a Tailwind 4 (2026-12-13):
  `npm ci` fallaba por el lockfile desactualizado.
- **docs: actualizar TODO y PRODUCT al estado real (2026-12-13).** TODO.md: la tarea post-merge
  de ADR-0005 (Vercel) se reemplaza por el cutover de ADR-0007 en 6 pasos; nuevas tareas
  (mergear `chore/hosting-cloudflare` y aceptar ADR-0007, commitear `package-lock.json`, revisar
  install scripts de esbuild/workerd, actualizar PROJECT.md); el rate limit de `/api/contact`
  pasa a Finalizado (binding del Worker) y el digest usa Cron Trigger de Cloudflare. PRODUCT.md:
  stack real (Astro 7 + Tailwind 4, un endpoint on-demand en Workers, InsForge, Node >= 22),
  formulario live desde 2026-08-01, los 5 proyectos publicados, CV existente, páginas Lab
  retiradas, y posicionamiento alineado al hero ("AI Engineer for secure, evidence-driven
  systems").
- **Hosting a Cloudflare Workers (2026-11-15, ADR-0007).** Reemplaza a ADR-0005 del mismo día: el
  plan Hobby de Vercel no admite uso comercial y el sitio promociona servicios de consultoría.
  Sobre Astro 7 el adapter actual (`@astrojs/cloudflare@14.4.8`) da 0 vulnerabilidades, así que el
  motivo técnico de ADR-0005 ya no aplica. Cabeceras de `vercel.json` a `public/_headers`, y
  rate limiting propio del Worker en `/api/contact`.
- **Tailwind CSS 3 → 4 (2026-11-15, ADR-0006).** Migración con el codemod oficial: config en CSS
  (`@theme`), componentes como `@utility`, renombres de utilidades en las plantillas, e integración
  por `@tailwindcss/vite` en lugar de PostCSS (con PostCSS el build de Astro falla al resolver
  `@import 'tailwindcss'`). Reemplaza al PR #6 de Dependabot, que no compilaba.
- **Hosting único en Vercel + migración a Astro 7 (2026-11-15, ADR-0005).** Reemplaza el adapter de
  Cloudflare por `@astrojs/vercel`: `/api/contact` vuelve a funcionar como Vercel Function (en producción
  devolvía 404). `npm audit` pasa de 19 vulnerabilidades a 0. Headers de seguridad en `vercel.json`
  (CSP en Report-Only), widget de ElevenLabs con versión fija + SRI, `security.txt`, `robots.txt`,
  validación de origen en el endpoint, CI con Actions fijadas por SHA + `npm audit`, y Dependabot.
- **aigis-control-plane: página del proyecto actualizada al cierre del P0 (2026-11-09).** Summary y cuerpo
  nuevos: tools de perfil fijo, Docker por defecto, decisiones desde datos que el agente no puede escribir, S01-S08,
  historia del P0 y benchmark post-fix 24/24 PASS ($0.040 cost-to-pass). Reemplaza la cifra vieja de "221 tests".
- **Decisión de arquitectura: proyecto `aigis-content-engine` reencuadrado como AI
  Content Engine.** MVP acotado a un solo publisher (LinkedIn) con aprobación humana
  obligatoria; el blog pasa a Fase 2, vía GitOps (`Content Asset → Markdown → Git branch → PR
  → CI → merge → Astro build`), sin agregar SSR al sitio. Backend del pipeline: **InsForge**
  (se corrige de Supabase, decisión previa del mismo día, a InsForge tras consolidar la
  arquitectura completa). Ver `docs/ADR/0004-blog-automation-insforge-gitops.md`. Nada de
  esto implementado todavía — el MVP se prototipa en una rama aparte, no en `main`.
- **Retiradas las páginas "AI Lab" y "Blue Team Lab"** (`/ai-lab`, `/blue-team-lab`) del
  sitio — contenido genérico sin writeups reales, ya no encajaba con el reposicionamiento
  a "AI & Cloud Security Engineer". Borradas las páginas y sus links en nav y footer; la
  columna "Labs" del footer (que quedaba solo con "Services") se renombró a "More".
- **Formulario de contacto en producción.** `/contact` + `src/pages/api/contact.ts`, única
  página SSR del sitio — guarda los envíos en InsForge (Postgres), ver
  `docs/ADR/0003-insforge-contact-form.md`. `INSFORGE_SERVICE_KEY` cargado en Cloudflare
  (`wrangler secret put`) y en `.dev.vars` local; probado end-to-end (automatizado y en
  browser). Bug encontrado y corregido durante la prueba: el código apuntaba a
  `{INSFORGE_BASE_URL}/api/db/{table}` (404, ruta inexistente); la ruta real de la API de
  InsForge es `/api/database/records/{table}`. También se limpió un secret mal nombrado en
  Cloudflare (`INSFORGE_SERVICE_KE`, sin la Y final) de un intento manual previo. Pendiente:
  digest diario (fase 2 del ADR-0003).
- Secrets del proyecto migrados a **Infisical** como fuente de verdad (antes solo vivían en
  `.dev.vars`/Cloudflare directo). Cloudflare Workers no lee Infisical, así que cada secret
  se sigue replicando a mano en Cloudflare (secret) y `.dev.vars` local — ver TODO.md. CLI
  instalado, logueado, y repo linkeado (`.infisical.json`).
- Dominio raíz `aigis-cloud.com` migrado a Cloudflare Workers (`www` sigue en Vercel sin
  cambios) — decisión tomada al configurar seguridad del dominio (SSL Full Strict, HSTS,
  WAF, Bot Fight Mode). Mergeado el PR auto-generado por Cloudflare con el adapter
  `@astrojs/cloudflare` + `wrangler.jsonc`. Ver `docs/ADR/0002-dual-hosting-cloudflare-vercel.md`.
  Introduce 11 vulnerabilidades npm conocidas (7 high) heredadas del adapter, aceptadas y
  documentadas en SECURITY.md — el fix real requiere migrar Astro 4→7 (ver TODO.md).
- Actualizado el link de LinkedIn a `cesar-dario-aguilar-ai` (Nav, Footer, contact, resume,
  README) — reemplaza `cesar-dario-aguilar-a0324b15` en todo el sitio.
- Agregada página de detalle por proyecto (`/portfolio/[slug]`) con mini case study
  (Problem / Architecture decisions / Result) para `agent-orchestrator-soc`,
  `rag-api-cloud` y `local-rag-second-brain` — home y `/portfolio` ahora enlazan ahí en
  vez de ir directo al repo externo. `blue-team-detection-lab` quedó pendiente: el repo
  está vacío en GitHub. De paso se corrigió `.markdown-body` en `global.css`, reemplazando
  clases `prose`/`prose-invert` de un plugin de Tailwind que nunca se instaló (el body del
  blog se renderizaba sin estilo).
- Subido CV real a `public/resume.pdf` (v2) y unificado el email de contacto en
  `/contact` a `cda.admin@aigis-cloud.com` (coincide con el CV).
- Agregado `DESIGN.md` (impeccable document) y pase de estilo "Ops Console" en las 9
  páginas: acento cian/violeta restringido a señal real (se retiró el glow ambiental del
  hero y el uso decorativo de `gradient-text` en logo/nav/footer), botón primario pasó de
  gradiente a cian sólido, listas de features (ai-lab, blue-team-lab, services) migraron
  de cards repetidas a filas tipo consola, kickers ahora muestran la ruta real (`~/blog`,
  etc.), y contacto/resume ya no muestran notas "TODO" visibles al público (resume detecta
  en build si `public/resume.pdf` existe y muestra "coming soon" en vez de un link roto).
- Agregado `PRODUCT.md` (impeccable init): contexto de producto durable — audiencia
  (recruiters/hiring managers de AI Engineering), posicionamiento (AI aplicada a
  operaciones de seguridad), y requisito confirmado de formulario de contacto con
  entrega diaria (digest) al owner, aún sin implementar.
- Pendiente: CV real (`public/resume.pdf`), contenido/copy definitivo, foto/logo.
- Se removieron `context/` y `plantilla-proyecto-claude/` del repo: eran scaffolding
  genérico sin llenar, redundante con PROJECT.md/CLAUDE.md/TODO.md y ausente en el resto
  de los repos de portfolio. La plantilla reutilizable de proyecto ya vive en el vault
  (`segundo-cerebro/_templates/proyecto/`), no debía commitearse en un repo público.

## [0.2.1] - 2026-07-24
### Fixed
- Corregida inconsistencia: PROJECT.md marcaba "conectar dominio" como pendiente cuando
  ya estaba hecho (ver TODO.md/README.md).

## [0.2.0] - 2026-07-24
### Added
- Scaffold del sitio con Astro + Tailwind CSS (estático).
- 9 páginas: home, portafolio, blog (index + slug), laboratorio-ia, laboratorio-htb,
  servicios, certificaciones, cv, contacto.
- Content collections (`proyectos`, `blog`) con las 4 entradas de portafolio de `cd-aguilar`.
- CI actualizado a Node/Astro (`npm install && npm run build`).

## [0.1.0] - 2026-07-24
### Added
- Estructura inicial del proyecto (template genérico .claude/docs/contexto).
