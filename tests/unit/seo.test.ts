import { fc, test } from '@fast-check/vitest';
import { describe, expect, it } from 'vitest';
import { locales } from '../../src/lib/i18n/locales.ts';
import {
  buildMeta,
  type MetaInput,
  ogImagePath,
  type PersonFacts,
  type StructuredDataInput,
  serializeJsonLd,
  structuredData,
} from '../../src/lib/seo.ts';

const base: MetaInput = {
  site: new URL('https://fguinez.cl'),
  siteName: 'fguinez.cl',
  locale: 'en',
  page: { route: 'experience' },
  title: 'Experience',
  description: 'A description',
  imageAlt: 'Pinout of the site',
};

describe('buildMeta', () => {
  it('suffixes page titles with the site name', () => {
    expect(buildMeta(base).title).toBe('Experience · fguinez.cl');
  });

  it('titles the home page with the site name alone', () => {
    const { title: _omitted, ...home } = base;

    expect(buildMeta({ ...home, page: { route: 'home' } }).title).toBe('fguinez.cl');
  });

  it('names the person between the page title and the site name', () => {
    expect(buildMeta({ ...base, person: 'Ada' }).title).toBe('Experience · Ada · fguinez.cl');
  });

  it('titles the home page with its own title alone, which names the person already', () => {
    expect(
      buildMeta({ ...base, page: { route: 'home' }, title: 'Ada, Engineer at Org', person: 'Ada' }).title,
    ).toBe('Ada, Engineer at Org');
  });

  it('leaves the person out of the 404 title', () => {
    expect(buildMeta({ ...base, page: { route: 'notFound' }, title: 'Not found', person: 'Ada' }).title).toBe(
      'Not found · fguinez.cl',
    );
  });

  it('points canonical and og:url at the absolute localized path', () => {
    const meta = buildMeta(base);

    expect(meta.canonical).toBe('https://fguinez.cl/en/experience/');
    expect(meta.openGraph.url).toBe(meta.canonical);
  });

  it('lists every language plus x-default as alternates', () => {
    const meta = buildMeta({ ...base, locale: 'es' });

    expect(meta.alternates).toEqual([
      { hreflang: 'es-CL', href: 'https://fguinez.cl/experiencia/' },
      { hreflang: 'en', href: 'https://fguinez.cl/en/experience/' },
      { hreflang: 'x-default', href: 'https://fguinez.cl/experiencia/' },
    ]);
  });

  it.each([
    ['es', 'es-CL', 'es_CL', ['en_US']],
    ['en', 'en', 'en_US', ['es_CL']],
  ] as const)('sets lang and Open Graph locales for %s', (locale, lang, ogLocale, alternates) => {
    const meta = buildMeta({ ...base, locale });

    expect(meta.lang).toBe(lang);
    expect(meta.openGraph.locale).toBe(ogLocale);
    expect(meta.openGraph.alternateLocales).toEqual(alternates);
  });

  it('keeps the 404 page out of the index, without canonical or alternates', () => {
    const meta = buildMeta({ ...base, page: { route: 'notFound' } });

    expect(meta.robots).toBe('noindex');
    expect(meta.canonical).toBeUndefined();
    expect(meta.alternates).toEqual([]);
    expect(meta.openGraph.url).toBeUndefined();
  });

  it('points og:image at the card of the page, absolute', () => {
    const meta = buildMeta(base);

    expect(meta.openGraph.image).toBe('https://fguinez.cl/og/experience-en.png');
    expect(meta.openGraph.imageAlt).toBe('Pinout of the site');
  });

  it('gives the 404 page its own card too', () => {
    expect(buildMeta({ ...base, page: { route: 'notFound' } }).openGraph.image).toBe(
      'https://fguinez.cl/og/not-found-en.png',
    );
  });
});

describe('ogImagePath', () => {
  it.each([
    [{ route: 'home' }, 'es', '/og/home-es.png'],
    [{ route: 'experience' }, 'en', '/og/experience-en.png'],
    [{ route: 'contact' }, 'es', '/og/contact-es.png'],
    [{ route: 'projects' }, 'en', '/og/projects-en.png'],
    [{ route: 'project', slug: 'any' }, 'es', '/og/projects-es.png'],
    [{ route: 'notFound' }, 'es', '/og/not-found-es.png'],
  ] as const)('maps %o in %s to %s', (page, locale, expected) => {
    expect(ogImagePath(page, locale)).toBe(expected);
  });
});

const ada: PersonFacts = {
  name: 'Ada',
  position: { role: 'Engineer', organization: 'Org', url: 'https://org.example/' },
  education: [
    { institution: 'University', url: 'https://uni.example/' },
    { institution: 'University' },
    { institution: ['School', 'Other School'], url: 'https://ambiguous.example/' },
  ],
  links: [
    { kind: 'email', url: 'mailto:ada@example.com' },
    { kind: 'linkedin', url: 'https://www.linkedin.com/in/ada/' },
    { kind: 'github', url: 'https://github.com/ada' },
    { kind: 'other', url: 'https://example.com/' },
  ],
};

const home: StructuredDataInput = {
  site: new URL('https://fguinez.cl'),
  siteName: 'fguinez.cl',
  locale: 'en',
  page: { route: 'home' },
  person: ada,
};

describe('structuredData', () => {
  it('describes the site in the language of the page', () => {
    const [website] = structuredData({ ...home, locale: 'es' })['@graph'];

    expect(website).toEqual({
      '@type': 'WebSite',
      '@id': 'https://fguinez.cl/#website',
      name: 'fguinez.cl',
      url: 'https://fguinez.cl/',
      inLanguage: 'es-CL',
    });
  });

  it('adds the person on the home page from the given facts only', () => {
    const [, person] = structuredData(home)['@graph'];

    expect(person).toEqual({
      '@type': 'Person',
      '@id': 'https://fguinez.cl/#person',
      name: 'Ada',
      url: 'https://fguinez.cl/',
      jobTitle: 'Engineer',
      worksFor: { '@type': 'Organization', name: 'Org', url: 'https://org.example/' },
      alumniOf: [
        { '@type': 'EducationalOrganization', name: 'University', url: 'https://uni.example/' },
        { '@type': 'EducationalOrganization', name: 'School' },
        { '@type': 'EducationalOrganization', name: 'Other School' },
      ],
      sameAs: ['https://www.linkedin.com/in/ada/', 'https://github.com/ada'],
    });
  });

  it('leaves out every property whose facts are missing', () => {
    const [, person] = structuredData({ ...home, person: { name: 'Ada', education: [], links: [] } })[
      '@graph'
    ];

    expect(person).toEqual({
      '@type': 'Person',
      '@id': 'https://fguinez.cl/#person',
      name: 'Ada',
      url: 'https://fguinez.cl/',
    });
  });

  it('describes the same person with the same url in every locale', () => {
    const persons = locales.map((locale) => structuredData({ ...home, locale })['@graph'][1]);

    expect(new Set(persons.map((person) => person?.['url'])).size).toBe(1);
    expect(new Set(persons.map((person) => person?.['@id'])).size).toBe(1);
  });

  it.each([{ route: 'experience' }, { route: 'contact' }, { route: 'notFound' }] as const)(
    'describes only the site on %o',
    (page) => {
      expect(structuredData({ ...home, page })['@graph'].map((node) => node['@type'])).toEqual(['WebSite']);
    },
  );

  it('describes only the site when there is no person', () => {
    expect(structuredData({ ...home, person: undefined })['@graph']).toHaveLength(1);
  });
});

describe('serializeJsonLd', () => {
  it('escapes markup so the text cannot close its script element', () => {
    const json = serializeJsonLd(structuredData({ ...home, siteName: '</script><b>' }));

    expect(json).not.toContain('<');
    expect(json).toContain('\\u003c/script>');
  });

  test.prop([fc.string()])('round-trips any site name through JSON.parse without a "<"', (siteName) => {
    const data = structuredData({ ...home, siteName });

    const json = serializeJsonLd(data);

    expect(json).not.toContain('<');
    expect(JSON.parse(json)).toEqual(data);
  });
});
