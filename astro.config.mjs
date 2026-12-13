import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import tailwindcss from '@tailwindcss/vite';

// Hosting único: Cloudflare Workers (ver docs/ADR/0007-hosting-cloudflare-workers.md).
// El sitio es estático; la única ruta on-demand es /api/contact (prerender = false).
// Tailwind 4 se integra por el plugin de Vite, no por PostCSS (ver ADR-0006).
export default defineConfig({
  site: 'https://www.aigis-cloud.com',
  adapter: cloudflare(),
  // Native CSP (Astro >= 6): Astro hashes every script it bundles or inlines and emits the
  // policy as <meta http-equiv="content-security-policy"> on each page, so script-src needs
  // no 'unsafe-inline'. frame-ancestors cannot be set from <meta>: it lives in public/_headers.
  // Not supported with this feature: <ClientRouter /> and Shiki (neither is used here).
  security: {
    csp: {
      algorithm: 'SHA-256',
      directives: [
        "default-src 'self'",
        "font-src 'self'",
        "img-src 'self' data: https://avatars.githubusercontent.com",
        // ElevenLabs widget (loaded on click): API, realtime voice, and LiveKit media.
        "connect-src 'self' https://*.elevenlabs.io wss://*.elevenlabs.io https://*.livekit.cloud wss://*.livekit.cloud",
        "media-src 'self' blob: data:",
        "worker-src 'self' blob:",
        "base-uri 'self'",
        "form-action 'self'",
        "object-src 'none'",
      ],
      scriptDirective: {
        // Only the pinned widget build, not all of unpkg. The hashes are added by Astro.
        resources: ["'self'", 'https://unpkg.com/@elevenlabs/convai-widget-embed@0.26.0/'],
      },
      styleDirective: {
        // The widget injects inline styles; with 'unsafe-inline' Astro skips style hashes.
        resources: ["'self'", "'unsafe-inline'"],
      },
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
