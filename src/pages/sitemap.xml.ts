import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

// Generado en el build. Las páginas salen de src/pages y de las colecciones: una página nueva
// entra sola.
export const prerender = true;

export const GET: APIRoute = async ({ site }) => {
  const pages = Object.keys(import.meta.glob('./**/*.astro'))
    // /services no se indexa hasta que la oferta comercial esté lista.
    .filter((file) => !file.includes('[') && file !== './services.astro')
    .map((file) => file.replace(/^\./, '').replace(/(index)?\.astro$/, ''))
    .map((path) => ({ path: path.endsWith('/') ? path : `${path}/`, lastmod: undefined as string | undefined }));
  const projects = (await getCollection('projects')).map((p) => ({ path: `/portfolio/${p.id}/`, lastmod: undefined }));
  const posts = (await getCollection('blog')).map((p) => ({
    path: `/blog/${p.id}/`,
    lastmod: p.data.date.toISOString().slice(0, 10),
  }));

  const urls = [...pages, ...projects, ...posts]
    .sort((a, b) => a.path.localeCompare(b.path))
    .map(({ path, lastmod }) => `  <url><loc>${new URL(path, site).href}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`);

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
