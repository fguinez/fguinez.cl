import { defaultLocale, type Locale, languageTags, locales } from './i18n/locales.ts';
import { localizedPath, type Page } from './i18n/routes.ts';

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
    /** Absolute URL of the page's own 1200×630 PNG card. */
    image: string;
  };
}

/** Size of every Open Graph card, as rendered at build time. */
export const ogImageSize = { width: 1200, height: 630 } as const;

/** Site-relative path of a page's Open Graph card, e.g. `/og/en/experience.png`. */
export function ogImagePath(page: Page, locale: Locale): string {
  const name = (() => {
    switch (page.route) {
      case 'project':
        return `project-${page.slug}`;
      case 'notFound':
        return 'not-found';
      default:
        return page.route;
    }
  })();
  return `/og/${locale}/${name}.png`;
}

/** Builds every `<head>` value for a page from its language-independent identity. */
export function buildMeta(input: MetaInput): Meta {
  const { site, siteName, locale, page, description } = input;
  const title = input.title === undefined ? siteName : `${input.title} · ${siteName}`;
  const ogLocale = languageTags[locale].replace('-', '_');
  const image = new URL(ogImagePath(page, locale), site).href;
  const alternateLocales = locales
    .filter((other) => other !== locale)
    .map((other) => languageTags[other].replace('-', '_'));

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
