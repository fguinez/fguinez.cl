import { type Institution, institutionNames } from './education.ts';
import { defaultLocale, type Locale, languageTags, locales, ogLocales } from './i18n/locales.ts';
import { localizedPath, type Page } from './i18n/routes.ts';

export interface MetaInput {
  /** Absolute origin of the production site, e.g. `https://fguinez.cl`. */
  site: URL;
  siteName: string;
  locale: Locale;
  page: Page;
  /**
   * Page title, suffixed with the site name; without it the site name stands alone.
   * The home title stands alone too: it names the person, and the suffix would push it past 60 characters.
   */
  title?: string;
  /** The person the site is about, named in the title of every indexed page but the home page, which is about them. */
  person?: string | undefined;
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
export type OgCard = 'home' | 'experience' | 'projects' | 'contact' | 'colophon' | 'not-found';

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
  const { site, siteName, locale, page, person, description, imageAlt } = input;
  const named = page.route !== 'notFound' && page.route !== 'home' && person !== undefined;
  const title =
    input.title === undefined
      ? siteName
      : page.route === 'home'
        ? input.title
        : [input.title, ...(named ? [person] : []), siteName].join(' · ');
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

/** A schema.org node, as it goes into a JSON-LD `@graph`. */
export type JsonLdNode = Record<string, unknown>;

export interface JsonLd {
  '@context': 'https://schema.org';
  '@graph': JsonLdNode[];
}

export interface PersonFacts {
  name: string;
  /** The current position; without one, `jobTitle` and `worksFor` stay out. */
  position?: { role: string; organization: string; url?: string | undefined } | undefined;
  /** Each entry lists its schools; a `url` belongs to an entry with only one. */
  education: readonly { institution: Institution; url?: string | undefined }[];
  links: readonly { kind: string; url: string }[];
}

export interface StructuredDataInput {
  site: URL;
  siteName: string;
  locale: Locale;
  page: Page;
  person?: PersonFacts | undefined;
}

/** Profiles that identify the same person; email and generic links do not. */
const sameAsKinds = new Set(['github', 'linkedin', 'website']);

function organization(type: string, name: string, url: string | undefined): JsonLdNode {
  return { '@type': type, name, ...(url === undefined ? {} : { url }) };
}

/** One person in every locale: the `@id` and `url` both name the default-locale home page. */
function personNode(person: PersonFacts, site: URL): JsonLdNode {
  const { position } = person;
  const url = new URL(localizedPath({ route: 'home' }, defaultLocale), site).href;
  const institutions = new Map<string, string | undefined>();
  for (const { institution, url } of person.education) {
    const names = institutionNames(institution);
    for (const name of names) {
      if (!institutions.has(name)) institutions.set(name, names.length === 1 ? url : undefined);
    }
  }
  const alumniOf = [...institutions].map(([name, url]) => organization('EducationalOrganization', name, url));
  const sameAs = [
    ...new Set(person.links.filter((link) => sameAsKinds.has(link.kind)).map((link) => link.url)),
  ];
  return {
    '@type': 'Person',
    '@id': `${url}#person`,
    name: person.name,
    url,
    ...(position === undefined
      ? {}
      : {
          jobTitle: position.role,
          worksFor: organization('Organization', position.organization, position.url),
        }),
    ...(alumniOf.length === 0 ? {} : { alumniOf }),
    ...(sameAs.length === 0 ? {} : { sameAs }),
  };
}

/** The JSON-LD of a page: the site in its language on every page, and the person on the home page. */
export function structuredData(input: StructuredDataInput): JsonLd {
  const { site, siteName, locale, page, person } = input;
  const url = new URL(localizedPath({ route: 'home' }, locale), site).href;
  const website: JsonLdNode = {
    '@type': 'WebSite',
    '@id': `${url}#website`,
    name: siteName,
    url,
    inLanguage: languageTags[locale],
  };
  const graph =
    page.route === 'home' && person !== undefined ? [website, personNode(person, site)] : [website];
  return { '@context': 'https://schema.org', '@graph': graph };
}

/** JSON safe to place inside `<script>`: `<` is escaped, so the text can never close the element. */
export function serializeJsonLd(data: JsonLd): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
