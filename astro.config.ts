import { execFileSync } from 'node:child_process';
import { appendFile, readFile, rename, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sitemap from '@astrojs/sitemap';
import type { AstroIntegration } from 'astro';
import { defineConfig } from 'astro/config';
import { countRedirectRules, trailingSlashRedirects } from './src/lib/redirects.ts';
import { sitemapLinks } from './src/lib/sitemap.ts';

const site = 'https://fguinez.cl';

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

/**
 * Appends permanent redirects from the slash-less and `index.html` forms of
 * every page to `dist/_redirects`, ahead of `html_handling`'s 307 (docs/adr/0018).
 */
const permanentTrailingSlash: AstroIntegration = {
  name: 'permanent-trailing-slash',
  hooks: {
    'astro:build:done': async ({ dir, pages }) => {
      const paths = pages.map(({ pathname }) => `/${pathname}`).filter((path) => !path.endsWith('/404/'));
      const file = new URL('_redirects', dir);
      const rules = trailingSlashRedirects(paths, countRedirectRules(await readFile(file, 'utf8')));
      await appendFile(
        file,
        `\n# Generated at build: canonical slash form, permanently.\n${rules.join('\n')}\n`,
      );
    },
  },
};

/** Date of the commit being built: every page is rendered from it, so it is when the site last changed. */
const lastCommitDate = new Date(
  execFileSync('git', ['log', '-1', '--format=%cI'], { encoding: 'utf8' }).trim(),
);

export default defineConfig({
  site,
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
      filter: (page) => !page.endsWith('/404/'),
      lastmod: lastCommitDate,
      // Only hreflang links (xhtml) are used; the other namespaces would declare nothing.
      namespaces: { news: false, image: false, video: false },
      // Same hreflang links as each page's `<head>`, including localized slugs.
      serialize: (item) => ({ ...item, links: sitemapLinks(item.url, new URL(site)) }),
    }),
    localized404,
    permanentTrailingSlash,
  ],
  devToolbar: { enabled: false },
});
