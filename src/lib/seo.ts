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
  /** Open Graph image: a site path such as `/og/es-home.png`, or an absolute URL. */
  image: OgImageInput;
}

export interface OgImageInput {
  src: string;
  alt: string;
  width: number;
  height: number;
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
    /** Always absolute: crawlers do not resolve relative image URLs. */
    image: OgImageInput;
  };
}

/** Builds every `<head>` value for a page from its language-independent identity. */
export function buildMeta(input: MetaInput): Meta {
  const { site, siteName, locale, page, description } = input;
  const title = input.title === undefined ? siteName : `${input.title} · ${siteName}`;
  const ogLocale = languageTags[locale].replace('-', '_');
  const image = { ...input.image, src: new URL(input.image.src, site).href };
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

/** Pages with a pre-rendered Open Graph image in `public/og/` (see `scripts/og.ts`). */
export const ogImagePages = ['home', 'experience', 'projects', 'contact', 'notFound'] as const;

export type OgImagePage = (typeof ogImagePages)[number];

/** Size of every pre-rendered Open Graph image. */
export const ogImageSize = { width: 1200, height: 630 } as const;

/** Site path of a page's Open Graph image; a project without a cover shares the projects image. */
export function ogImagePath(page: Page, locale: Locale): string {
  const key: OgImagePage = page.route === 'project' ? 'projects' : page.route;
  const slug = key === 'notFound' ? 'not-found' : key;
  return `/og/${locale}-${slug}.png`;
}

export interface Credential {
  /** Role or program. */
  title: string;
  /** Organization or institution. */
  place: string;
}

/**
 * A factual description from content alone: `Role at Employer. Degree, University.`
 * `at` is the locale's word between role and employer. Undefined without either fact.
 */
export function profileDescription(
  role: Credential | undefined,
  degree: Credential | undefined,
  at: string,
): string | undefined {
  const sentences = [
    role && `${role.title} ${at} ${role.place}.`,
    degree && `${degree.title}, ${degree.place}.`,
  ].filter((sentence) => sentence !== undefined);
  return sentences.length > 0 ? sentences.join(' ') : undefined;
}
