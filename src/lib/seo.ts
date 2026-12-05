import { defaultLocale, type Locale, languageTags, locales, ogLocales } from './i18n/locales.ts';
import { localizedPath, type Page } from './i18n/routes.ts';

export interface MetaInput {
  /** Absolute origin of the production site, e.g. `https://fguinez.cl`. */
  site: URL;
  siteName: string;
  locale: Locale;
  page: Page;
  /** Page title, suffixed with the site name; without it the site name stands alone. */
  title?: string;
  description: string;
  /** Text alternative of the Open Graph image. */
  imageAlt: string;
}

export interface AlternateLink {
  hreflang: string;
  href: string;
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
    /** Absolute URL of the 1200×630 card for this page. */
    image: string;
    imageAlt: string;
  };
}

/** Pages that share one Open Graph card: a project uses the projects card. */
export type OgCard = 'home' | 'experience' | 'projects' | 'contact' | 'not-found';

export function ogCard(page: Page): OgCard {
  switch (page.route) {
    case 'project':
      return 'projects';
    case 'notFound':
      return 'not-found';
    default:
      return page.route;
  }
}

/** Site-relative path of a page's Open Graph image, one per card and locale. */
export function ogImagePath(page: Page, locale: Locale): string {
  return `/og/${ogCard(page)}-${locale}.png`;
}

/** One link per language plus `x-default`, shared by `<head>` and the sitemap. */
export function alternateLinks(page: Exclude<Page, { route: 'notFound' }>, site: URL): AlternateLink[] {
  const absolute = (path: string) => new URL(path, site).href;
  return [
    ...locales.map((other) => ({
      hreflang: languageTags[other],
      href: absolute(localizedPath(page, other)),
    })),
    { hreflang: 'x-default', href: absolute(localizedPath(page, defaultLocale)) },
  ];
}

/** Builds every `<head>` value for a page from its language-independent identity. */
export function buildMeta(input: MetaInput): Meta {
  const { site, siteName, locale, page, description, imageAlt } = input;
  const title = input.title === undefined ? siteName : `${input.title} · ${siteName}`;
  const ogLocale = ogLocales[locale];
  const image = new URL(ogImagePath(page, locale), site).href;
  const alternateLocales = locales.filter((other) => other !== locale).map((other) => ogLocales[other]);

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
        imageAlt,
      },
    };
  }

  const canonical = new URL(localizedPath(page, locale), site).href;
  const alternates = alternateLinks(page, site);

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
      imageAlt,
    },
  };
}
