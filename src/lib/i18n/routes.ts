import type { Locale } from './locales.ts';

/** Localized paths of every static page. Slugs are native to each language. */
export const routes = {
  home: { es: '/', en: '/en/' },
  experience: { es: '/experiencia/', en: '/en/experience/' },
  projects: { es: '/proyectos/', en: '/en/projects/' },
  contact: { es: '/contacto/', en: '/en/contact/' },
  colophon: { es: '/colofon/', en: '/en/colophon/' },
} as const satisfies Record<string, Record<Locale, string>>;

export type RouteKey = keyof typeof routes;

/** A page the site can render, independent of its language. */
export type Page = { route: RouteKey } | { route: 'project'; slug: string } | { route: 'notFound' };

export function localizedPath(page: Page, locale: Locale): string {
  switch (page.route) {
    case 'project':
      return `${routes.projects[locale]}${page.slug}/`;
    case 'notFound':
      return routes.home[locale];
    default:
      return routes[page.route][locale];
  }
}

export function cvPath(locale: Locale): string {
  return `/cv/francisco-guinez-cv-${locale}.pdf`;
}

/** The contact card, one file for every locale; `src/pages/francisco-guinez.vcf.ts` renders it. */
export const vcardPath = '/francisco-guinez.vcf';
