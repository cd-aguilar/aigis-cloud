# TODO

## Pendiente
- [ ] ElevenLabs: reducir la retención del agente (por defecto 2 años) y desactivar la grabación de
      audio; después ajustar el plazo en `/privacy`.
- [ ] Revisar `/privacy` con un abogado antes de abrir la consultora (incluye si corresponde
      inscribir la base ante la AAIP).
- [ ] Sumar Turnstile a `/contact` (el rate limit del Worker es aproximado, ver SECURITY.md).
- [ ] Avisar cuando llega un envío del formulario por Telegram: hoy solo queda en D1.
- [ ] Después del cutover: borrar la clave de InsForge de `.dev.vars` y revocarla.
- [ ] Mergear la rama `chore/hosting-cloudflare` a `main` (main sigue en el merge del PR #8)
      y pasar ADR-0007 de "Propuesta" a "Aceptada".
- [ ] Cutover de hosting a Cloudflare Workers (ADR-0007), en este orden:
  1. [x] Agregar el dominio a Cloudflare e importar la zona actual de Hostinger (MX incluidos).
  2. [x] Cambiar los nameservers en Hostinger (2027-01-01).
  3. [x] Verificar sitio y correo (2027-01-01; el correo pasó a Email Routing, solo recepción).
  4. [ ] Desplegar el Worker y apuntarle el dominio.
  5. [ ] Probar `/contact` de punta a punta.
  6. [ ] Borrar el proyecto de Vercel y revocar sus tokens.
- [ ] Revisar `css-what` (5 moderadas, vía `astro` → `svgo`) cuando `svgo` lo actualice, y si
      el `overrides` de `path-to-regexp` sigue haciendo falta (ver SECURITY.md).
- [ ] Revisar los install scripts bloqueados de `esbuild` y `workerd`
      (`npm install-scripts ls`). `npm run build` y `npm run preview` funcionan sin ellos
      (verificado el 2026-12-13); falta probar `npm run deploy`.
- [ ] Actualizar PROJECT.md: la nota del 2026-11-15 y la sección de hosting dual todavía
      hablan de Vercel.
- [ ] Si se repone la demo de agent-orchestrator-soc, hostearla fuera de la notebook (no
      volver al Cloudflare Tunnel contra localhost) y recién ahí reponer el campo `demo`.
- [ ] Case study de `blue-team-detection-lab` — el repo en GitHub está vacío (sin README,
      sin código), así que no se pudo escribir un case study grounded como el de los otros
      tres. Falta cargar contenido real al repo, o pasarme el material como con
      agent-orchestrator-soc.
- [ ] Reemplazar bio/copy genérico de las páginas con contenido definitivo
- [ ] Autorizar conector de GitHub (OAuth) para sincronizar proyectos automáticamente
- [ ] Digest diario de `contact_submissions` (fase 2 de ADR-0003) — falta: elegir servicio
      de envío de email (candidato: Resend), y un Cron Trigger de Cloudflare Workers que junte los envíos con `digested_at is null`, mande el digest, y marque
      `digested_at`. Sin esto, los envíos quedan guardados pero nadie los lee todavía.
  - [ ] Borrado automático de `contact_submissions` con más de 12 meses (es lo que promete el
        aviso de privacidad de `/contact`; mismo Cron Trigger del digest).
- [ ] Agregar foto/logo propio (reemplazar favicon genérico en `public/`)
- [ ] Primeros writeups de HTB en `src/content/blog`
- [ ] Revisar copy de `/services` cuando arranque la consultora

## En progreso
- [ ]

## Finalizado
- [x] `npm audit --audit-level=high` vuelve a pasar (2026-12-13): `npm audit fix` resolvió las 4
      altas de `ws`; quedan 5 moderadas de `css-what` (solo build), aceptadas en SECURITY.md.
- [x] Endurecimiento de privacidad y seguridad (2026-12-13, rama `fix/privacy-hardening`):
      fuentes alojadas en el sitio (`@fontsource`, sin Google Fonts), widget de ElevenLabs
      cargado solo al hacer clic, CSP nativa de Astro con hashes y aplicada en modo bloqueo
      (`script-src` sin `'unsafe-inline'` y limitado a la ruta exacta del widget en unpkg), y
      aviso de privacidad con retención de 12 meses en `/contact`.
- [x] Pasar la CSP de `Report-Only` a enforce (2026-12-13, ver SECURITY.md).
- [x] `package-lock.json` sincronizado con `npm install` y commiteado (2026-12-13): `npm ci`
      fallaba por el lockfile desactualizado tras Tailwind 4.
- [x] Tailwind CSS 3 → 4 (ADR-0006), mergeado en PR #8.
- [x] Build local verificado el 2026-12-13 (14 páginas, sin errores).
- [x] Rate limiting de `/api/contact` en el Worker: binding `CONTACT_RATE_LIMITER`, 5 envíos
      por minuto y por IP (ADR-0007).
- [x] Retiradas del sitio las páginas "AI Lab" y "Blue Team Lab" (`/ai-lab`, `/blue-team-lab`)
      — eran contenido genérico/placeholder sin writeups reales, y no encajaban con el
      reposicionamiento a "AI & Cloud Security Engineer". Se borraron ambas páginas, sus
      links en `Nav.astro` y `Footer.astro` (columna "Labs" del footer, que solo tenía
      "Services" como link real tras el retiro, se renombró a "More"), y se actualizó el
      "Alcance" en `PROJECT.md`.
- [x] Reordenados "Featured projects" (home + `/portfolio`) por peso para un reclutador AI
      Engineer: `agent-orchestrator-soc` (order 1) → `rag-api-cloud` (order 2) →
      `local-rag-second-brain` (order 3). Case study de `agent-orchestrator-soc` estaba
      desactualizada (decía que el eval y el gate de aprobación humana eran "próximos
      pasos" cuando ya estaban implementados) — reescrito summary/tags/Result y agregada
      línea de Architecture decisions sobre el gate (`interrupt()` + `MemorySaver`); sumado
      link a demo en vivo (`soc-api.aigis-cloud.com/docs`, campo `demo` del content
      collection). `rag-api-cloud` no necesitó reescritura, solo bajó de orden.
- [x] Formulario de contacto real (`/contact` + `src/pages/api/contact.ts`), guarda los
      envíos en InsForge (Postgres). Única página SSR del sitio (ver ADR-0003). **Live en
      producción desde 2026-08-01**: tabla creada, `INSFORGE_SERVICE_KEY` cargado en
      Cloudflare (`wrangler secret put`) y en `.dev.vars` local, probado end-to-end. De paso
      se corrigió un bug (ruta real de InsForge es `/api/database/records/{table}`, no
      `/api/db/{table}`) y se limpió un secret mal nombrado en Cloudflare. Pendiente: digest
      diario (fase 2, ver arriba).
- [x] Mini case study por proyecto (Problem / Architecture decisions / Result) para
      agent-orchestrator-soc, rag-api-cloud y local-rag-second-brain, con página de
      detalle nueva (`/portfolio/[slug]`) enlazada desde home y portfolio. Contenido de
      rag-api-cloud y local-rag-second-brain sacado de sus READMEs reales en GitHub, no
      inventado. De paso se arregló `.markdown-body`: la página de blog usaba clases
      `prose`/`prose-invert` de un plugin de Tailwind que nunca estuvo instalado, así que
      el contenido se renderizaba sin estilo.
- [x] CV real subido a `public/resume.pdf` (v2, 2026-07-24) — la página `/resume` ya
      detecta el archivo en build y muestra el botón de descarga real
- [x] CV alineado con LinkedIn (v3, 2026-08-02): corregido título de rol a "Radiation
      Safety Officer" y organización a "Nuclear Medicine and Radioterapy Center" para que
      coincida exactamente con el perfil actualizado
- [x] Perfil de LinkedIn actualizado (2026-08-02): About reescrito (sin stack/años), Top
      skills +FastAPI, servicio "Custom Software Development" agregado y publicado, fecha
      de fin de "Radiation Safety Officer" corregida a ene 2023 (ya no se superpone con el
      rol actual)
- [x] Email de contacto unificado a `cda.admin@aigis-cloud.com` en `/contact` (coincide
      con el CV).
- [x] Correo personal fuera del repo público (2026-12-13): README.md y SECURITY.md pasan a
      `cda.admin@aigis-cloud.com`; ya no queda ninguna aparición del Gmail en los archivos.
- [x] Template de proyecto instalado (.claude/, CI, docs de contexto)
- [x] Stack elegido: Astro + Tailwind CSS, estático
- [x] Scaffold del sitio (9 páginas) con content collections para proyectos y blog
- [x] Build verificado sin errores (`npm run build`)
- [x] Contenido inicial de portafolio cargado con los 4 repos de `cd-aguilar`
- [x] Dominio conectado: aigis-cloud.com en Vercel, DNS en Hostinger, SSL activo
- [x] Sitio traducido a inglés (rutas, nav, contenido, README) — "HTB Lab" renombrado a "Blue Team Lab"
