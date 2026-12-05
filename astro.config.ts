import { rename, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sitemap from '@astrojs/sitemap';
import type { AstroIntegration } from 'astro';
import { defineConfig } from 'astro/config';

/**
 * Cloudflare serves the nearest `404.html` up the path, so `/en/x` needs
 * `en/404.html`. Astro emits `en/404/index.html`; move it into place.
 */
const localized404: AstroIntegration = {
  name: 'localized-404',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      const en = fileURLToPath(new URL('en/', dir));
      await rename(`${en}404/index.html`, `${en}404.html`);
      await rm(`${en}404`, { recursive: true });
    },
  },
};

export default defineConfig({
  site: 'https://fguinez.cl',
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
    // External stylesheets keep the CSP free of inline-style hashes.
    inlineStylesheets: 'never',
  },
  i18n: {
    locales: ['es', 'en'],
    defaultLocale: 'es',
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'es', locales: { es: 'es-CL', en: 'en' } },
      filter: (page) => !page.endsWith('/404/'),
    }),
    localized404,
  ],
  devToolbar: { enabled: false },
});
