import { type Locale, locales } from './i18n/locales.ts';
import { type Page, type RouteKey, routes } from './i18n/routes.ts';
import { alternateLinks } from './seo.ts';

type IndexablePage = Exclude<Page, { route: 'notFound' }>;

/** The page a site path renders and its language, or `undefined` for paths outside `routes`. */
export function localizedPageForPath(path: string): { page: IndexablePage; locale: Locale } | undefined {
  for (const locale of locales) {
    for (const route of Object.keys(routes) as RouteKey[]) {
      if (routes[route][locale] === path) return { page: { route }, locale };
    }
    const slug = path.startsWith(routes.projects[locale]) ? path.slice(routes.projects[locale].length) : '';
    if (/^[^/]+\/$/.test(slug)) return { page: { route: 'project', slug: slug.slice(0, -1) }, locale };
  }
  return undefined;
}

/** The page a site path renders, or `undefined` for paths outside `routes`. */
export function pageForPath(path: string): IndexablePage | undefined {
  return localizedPageForPath(path)?.page;
}

const views = {
  home: 'HomeView',
  experience: 'ExperienceView',
  projects: 'ProjectsView',
  project: 'ProjectView',
  contact: 'ContactView',
  colophon: 'ColophonView',
} as const satisfies Record<IndexablePage['route'], string>;

/**
 * Repository paths whose last commit dates a page in the sitemap (docs/adr/0021):
 * its view, its locale's dictionary and every content entry it renders. The
 * layout reads the profile, experience, education, links and projects of the
 * locale for the description, the JSON-LD and the navigation, so every page
 * depends on them. Shared components and styles stay out: they change how a
 * page looks, not what it says.
 */
export function pageSources(
  page: IndexablePage,
  locale: Locale,
  projects = 'src/content/projects',
): string[] {
  const shared = [
    `src/components/views/${views[page.route]}.astro`,
    `src/lib/i18n/ui/${locale}.ts`,
    `src/content/profile/${locale}.yaml`,
    `src/content/experience/${locale}/`,
    `src/content/education/${locale}/`,
    'src/content/links/',
  ];
  switch (page.route) {
    case 'experience':
      return [
        ...shared,
        `${projects}/${locale}/`,
        `src/content/research/${locale}/`,
        `src/content/skills/${locale}.yaml`,
      ];
    case 'colophon':
      return [...shared, `${projects}/${locale}/`, `src/content/colophon/${locale}.yaml`];
    case 'project':
      // Only whether projects exist reaches the navigation; the page itself renders one entry.
      return [...shared, `${projects}/${locale}/${page.slug}.md`];
    default:
      return [...shared, `${projects}/${locale}/`];
  }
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
