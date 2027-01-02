// Entrada del Worker: las páginas y la API las atiende Astro; acá se suma la tarea programada.
import { handle } from '@astrojs/cloudflare/handler';

interface Env {
  CONTACT_DB: { prepare(query: string): { run(): Promise<{ meta: { changes: number } }> } };
}

export default {
  fetch: handle,
  // Cron diario (wrangler.jsonc): cumple el plazo de 12 meses que promete /privacy.
  async scheduled(_controller: unknown, env: Env) {
    const { meta } = await env.CONTACT_DB.prepare(
      "DELETE FROM contact_submissions WHERE created_at < strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-12 months')",
    ).run();
    console.log(`retention: ${meta.changes} submissions deleted`);
  },
};
