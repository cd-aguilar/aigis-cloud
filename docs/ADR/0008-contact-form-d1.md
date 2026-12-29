# ADR-0008: Formulario de contacto en Cloudflare D1 (reemplaza el storage de ADR-0003)

## Estado
Propuesta (2026-12-29). Reemplaza la elección de InsForge de ADR-0003; el resto de ese ADR
(endpoint único on-demand, honeypot, digest en fase 2) sigue vigente.

## Contexto
El formulario no guarda envíos. Prueba del 2026-12-29 en producción (Vercel): `POST
/api/contact` devuelve 500 porque falta `INSFORGE_SERVICE_KEY` en el entorno. Además, el
proyecto de InsForge responde 503: el plan Free se pausa por inactividad, riesgo que ADR-0003
ya anotaba. El hosting pasa a Cloudflare Workers (ADR-0007), que ofrece una base propia.

## Decisión
- Guardar los envíos en **Cloudflare D1**, con el binding `CONTACT_DB` y la base `aigis-contact`.
- Versionar el esquema en `migrations/` y aplicarlo con `wrangler d1 migrations apply`.
- Escribir con parámetros enlazados y no registrar datos del visitante en los logs.

## Alternativas consideradas
- **Reactivar InsForge**: volvería a pausarse y obliga a manejar una clave con más permisos
  que los necesarios.
- **Enviar solo un email por envío**: no deja registro ni permite el digest de `PRODUCT.md`.

## Consecuencias
- Desaparecen `INSFORGE_BASE_URL` e `INSFORGE_SERVICE_KEY` del sitio: no queda ninguna clave.
- El código solo funciona en Workers. No mergear a `main` mientras Vercel publique desde ahí.
- Antes de desplegar: `wrangler d1 create aigis-contact`, agregar `database_id` en
  `wrangler.jsonc` y correr `wrangler d1 migrations apply aigis-contact --remote`.
- Los envíos quedan guardados pero **nadie recibe un aviso** hasta implementar el digest. Se leen con
  `wrangler d1 execute aigis-contact --remote --command "SELECT * FROM contact_submissions"`.
- ADR-0004 (pipeline del blog sobre InsForge) no cambia con esta decisión.
