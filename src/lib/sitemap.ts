import { locales } from './i18n/locales.ts';
import { type Page, type RouteKey, routes } from './i18n/routes.ts';
import { alternateLinks } from './seo.ts';

type IndexablePage = Exclude<Page, { route: 'notFound' }>;

/** The page a site path renders, or `undefined` for paths outside `routes`. */
export function pageForPath(path: string): IndexablePage | undefined {
  for (const locale of locales) {
    for (const route of Object.keys(routes) as RouteKey[]) {
      if (routes[route][locale] === path) return { route };
    }
    const slug = path.startsWith(routes.projects[locale]) ? path.slice(routes.projects[locale].length) : '';
    if (/^[^/]+\/$/.test(slug)) return { route: 'project', slug: slug.slice(0, -1) };
  }
  return undefined;
}

/**
 * Sitemap alternates for a page URL. `@astrojs/sitemap` pairs locales only by
 * identical paths, so localized slugs need the same links as the page `<head>`.
 */
export function sitemapLinks(url: string, site: URL): { url: string; lang: string }[] {
  const page = pageForPath(new URL(url).pathname);
  if (page === undefined) return [];
  return alternateLinks(page, site).map(({ hreflang, href }) => ({
    url: href,
    lang: hreflang,
  }));
}
