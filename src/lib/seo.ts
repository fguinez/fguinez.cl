import { defaultLocale, type Locale, languageTags, locales } from './i18n/locales.ts';
import { localizedPath, type Page, type RouteKey } from './i18n/routes.ts';

export interface MetaInput {
  /** Absolute origin of the production site, e.g. `https://fguinez.cl`. */
  site: URL;
  siteName: string;
  locale: Locale;
  page: Page;
  /** Page title; the home page omits it and shows the site name alone. */
  title?: string;
  description: string;
}

export interface AlternateLink {
  hreflang: string;
  href: string;
}

export interface OgImage {
  url: string;
  width: number;
  height: number;
  alt: string;
}

/** Open Graph images are 1200 × 630, the size every major preview crops to. */
export const OG_IMAGE_SIZE = { width: 1200, height: 630 } as const;

/** One image per page and locale; a project shares its section's, the 404 the home page's. */
export function ogImagePath(page: Page, locale: Locale): string {
  const key: RouteKey =
    page.route === 'project' ? 'projects' : page.route === 'notFound' ? 'home' : page.route;
  return `/og/${locale}-${key}.png`;
}

export interface Meta {
  title: string;
  description: string;
  lang: string;
  /** Absent on pages that must not be indexed, such as the 404 page. */
  canonical?: string;
  alternates: AlternateLink[];
  robots?: string;
  openGraph: {
    type: 'website';
    siteName: string;
    title: string;
    description: string;
    locale: string;
    alternateLocales: string[];
    url?: string;
    image: OgImage;
  };
}

/** Builds every `<head>` value for a page from its language-independent identity. */
export function buildMeta(input: MetaInput): Meta {
  const { site, siteName, locale, page, description } = input;
  const title = input.title === undefined ? siteName : `${input.title} · ${siteName}`;
  const ogLocale = languageTags[locale].replace('-', '_');
  const alternateLocales = locales
    .filter((other) => other !== locale)
    .map((other) => languageTags[other].replace('-', '_'));
  const image: OgImage = {
    url: new URL(ogImagePath(page, locale), site).href,
    ...OG_IMAGE_SIZE,
    alt: title,
  };

  if (page.route === 'notFound') {
    return {
      title,
      description,
      lang: languageTags[locale],
      alternates: [],
      robots: 'noindex',
      openGraph: {
        type: 'website',
        siteName,
        title,
        description,
        locale: ogLocale,
        alternateLocales,
        image,
      },
    };
  }

  const absolute = (path: string) => new URL(path, site).href;
  const canonical = absolute(localizedPath(page, locale));
  const alternates: AlternateLink[] = [
    ...locales.map((other) => ({
      hreflang: languageTags[other],
      href: absolute(localizedPath(page, other)),
    })),
    { hreflang: 'x-default', href: absolute(localizedPath(page, defaultLocale)) },
  ];

  return {
    title,
    description,
    lang: languageTags[locale],
    canonical,
    alternates,
    openGraph: {
      type: 'website',
      siteName,
      title,
      description,
      locale: ogLocale,
      alternateLocales,
      url: canonical,
      image,
    },
  };
}
