# aigis-cloud — Estado del proyecto

_Última actualización: 1 ene 2027. Verificado contra DNS, Cloudflare y los dos sitios._

Resumen para arrancar cualquier sesión con contexto. El historial anterior (hosting dual,
InsForge) está en git.

## Resumen
El dominio ya usa el DNS de Cloudflare y el correo recibe. **La web pública sigue en Vercel y su
formulario no funciona**: el código corregido ya corre en una copia en `workers.dev` y falta
apuntarle el dominio.

| Pieza | Estado |
|---|---|
| DNS | Cloudflare desde el 2027-01-01 (registrador: Hostinger) |
| Web pública (`www`) | Vercel, versión del 2026-11-15 |
| Copia nueva | Worker `aigis-cloud`, `aigis-cloud.cdario-a.workers.dev` |
| Formulario público | Roto: falta `INSFORGE_SERVICE_KEY` en Vercel e InsForge no responde (503) |
| Formulario en la copia | Funciona, guarda en D1 (`aigis-contact`), probado el 2027-01-01 |
| Correo | Email Routing: `dario@` y `cda.admin@` reciben. **Solo recepción, no envía** |
| SPF / DKIM / DMARC | Publicados; DMARC en `p=reject` desde el 2027-01-01 |
| Túnel `SOC_agent` | Apagado en la PC; falta borrarlo en la cuenta vieja de Cloudflare |

## Repo
- Rama de trabajo: `feat/contact-d1`, subida a GitHub como respaldo, sin mergear
  (incluye `fix/privacy-hardening`).
- **No mergear a `main` mientras Vercel publique desde ahí**: el código solo funciona en Workers.

## Próximos pasos, en orden
1. Revisar `/privacy` y publicarla en la copia.
2. Turnstile en `/contact`.
3. Aviso por Telegram de cada envío (hoy quedan en D1 sin avisar).
4. Probar en la copia y apuntar el dominio al Worker (cutover, ADR-0007).
5. Mergear a `main` y borrar el proyecto de Vercel.
6. Entrar a la cuenta vieja de Cloudflare y borrar el túnel.
7. Proveedor de correo para enviar como `dario@`. Antes de contratarlo, DMARC en `p=none`.
8. DNSSEC y CAA, después del cutover.

## Gestión de secrets — migración a Infisical

- Infisical adoptado como fuente de verdad de secrets del proyecto (reemplaza guardarlos solo
  en `.dev.vars`/Cloudflare directo). Cloudflare Workers no lee Infisical directamente, así que
  cada secret se sigue replicando a mano en Cloudflare (secret) y `.dev.vars` local.
- CLI instalado (`winget install Infisical.infisical`, v0.43.116), logueado (`infisical login`,
  cuenta con org "Personal Org"), y repo linkeado (`infisical init` → `.infisical.json` con
  `workspaceId`, sin secrets, seguro de commitear).
- **Incidente de seguridad (1 ago 2026):** un `infisical secrets --env=dev` sin filtrar
  imprimió las 10 secrets del workspace "Personal" en texto plano en una terminal (quedaron en
  un archivo temporal y en el historial de una sesión de Claude Code) — no solo
  `INSFORGE_SERVICE_KEY`, sino también las API keys de Claude, OpenAI, Gemini, Groq/Grok,
  DeepSeek, LangSmith, el token de Pushover y el bearer de Obsidian. **Dario las está rotando
  por su cuenta** (revocar en cada dashboard de proveedor + actualizar en Infisical). Lección:
  usar `infisical secrets get <NOMBRE> --plain` o `infisical run -- <cmd>` para no volcar todo
  el vault a la terminal.

## LinkedIn + CV — alineación de marca personal (2 ago 2026)

- **Perfil de LinkedIn actualizado** (`linkedin.com/in/cesar-dario-aguilar-ai`):
  - "About": reescrito para describir forma de trabajar/valores en primera persona, sin
    mencionar stack técnico ni años de experiencia (ese espacio queda para la parte humana;
    el stack ya está en el headline y en Top skills).
  - Top skills: agregado **FastAPI** (Machine Learning, n8n, Python, FastAPI — 4/5).
  - Servicios: agregado **Custom Software Development** (junto a Web Design existente),
    publicado. Se probó agregar "AI Engineer" como servicio y **no existe** como categoría
    en la taxonomía fija de LinkedIn Services — no es un buscador libre, son ~16 categorías
    predefinidas (Finance, Operations, IT, Software Development, etc.), ninguna cubre
    títulos de rol de IA. Custom Software Development es lo más cercano disponible.
  - Experiencia "Radiation Safety Officer" (antes "Radiation Protection Supervisor" en el
    CV, desalineado): fecha de fin corregida de "Present" a **enero 2023** para no
    superponerse con "Artificial Intelligence Engineer" (feb 2023–presente). Se sacó la
    línea "Concurrent with the AI Engineer role above." de la descripción, que había
    quedado vieja tras el cambio de fechas.
  - **Límite verificado de LinkedIn:** no existe una visibilidad "solo reclutadores" para
    Top Skills (sí existe para "Open to work", que Dario ya tiene activo). Se revisó el
    menú de opciones de Skills (Reorder / Endorsement settings) para confirmarlo.
- **CV (`public/resume.pdf`) alineado con LinkedIn**, v3: corregido título de rol
  ("Radiation Safety Officer") y nombre de organización ("Nuclear Medicine and Radioterapy
  Center") para que coincidan exactamente con el perfil. Fechas y stack ya coincidían.
  Archivo regenerado con reportlab manteniendo el diseño original (mismo layout, tipografía
  y color navy). El "About me" del CV mantiene años de experiencia y menciones técnicas a
  propósito — es lo esperado en un currículum, a diferencia del About de LinkedIn.
