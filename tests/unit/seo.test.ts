import { describe, expect, it } from 'vitest';
import { buildMeta, type MetaInput, ogImagePath, profileDescription } from '../../src/lib/seo.ts';

const base: MetaInput = {
  site: new URL('https://fguinez.cl'),
  siteName: 'fguinez.cl',
  locale: 'en',
  page: { route: 'experience' },
  title: 'Experience',
  description: 'A description',
  image: { src: '/og/en-experience.png', alt: 'Experience', width: 1200, height: 630 },
};

describe('buildMeta', () => {
  it('suffixes page titles with the site name', () => {
    expect(buildMeta(base).title).toBe('Experience · fguinez.cl');
  });

  it('titles the home page with the site name alone', () => {
    const { title: _omitted, ...home } = base;

    expect(buildMeta({ ...home, page: { route: 'home' } }).title).toBe('fguinez.cl');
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
    ['es', 'es-CL', 'es_CL', ['en']],
    ['en', 'en', 'en', ['es_CL']],
  ] as const)('sets lang and Open Graph locales for %s', (locale, lang, ogLocale, alternates) => {
    const meta = buildMeta({ ...base, locale });

    expect(meta.lang).toBe(lang);
    expect(meta.openGraph.locale).toBe(ogLocale);
    expect(meta.openGraph.alternateLocales).toEqual(alternates);
  });

  it.each([
    ['/og/en-experience.png', 'https://fguinez.cl/og/en-experience.png'],
    ['https://cdn.example/cover.png', 'https://cdn.example/cover.png'],
  ])('makes the Open Graph image %s absolute', (src, expected) => {
    const meta = buildMeta({ ...base, image: { ...base.image, src } });

    expect(meta.openGraph.image).toEqual({ src: expected, alt: 'Experience', width: 1200, height: 630 });
  });

  it('keeps the 404 page out of the index, without canonical or alternates', () => {
    const meta = buildMeta({ ...base, page: { route: 'notFound' } });

    expect(meta.robots).toBe('noindex');
    expect(meta.canonical).toBeUndefined();
    expect(meta.alternates).toEqual([]);
    expect(meta.openGraph.url).toBeUndefined();
    expect(meta.openGraph.image.src).toBe('https://fguinez.cl/og/en-experience.png');
  });
});

describe('ogImagePath', () => {
  it.each([
    [{ route: 'home' } as const, 'es', '/og/es-home.png'],
    [{ route: 'experience' } as const, 'en', '/og/en-experience.png'],
    [{ route: 'project', slug: 'atlas' } as const, 'es', '/og/es-projects.png'],
    [{ route: 'notFound' } as const, 'en', '/og/en-not-found.png'],
  ])('%j in %s uses %s', (page, locale, expected) => {
    expect(ogImagePath(page, locale as 'es' | 'en')).toBe(expected);
  });
});

describe('profileDescription', () => {
  const role = { title: 'Software Engineer', place: 'Acme' };
  const degree = { title: 'Computer Engineering', place: 'University' };

  it.each([
    [role, degree, 'Software Engineer at Acme. Computer Engineering, University.'],
    [role, undefined, 'Software Engineer at Acme.'],
    [undefined, degree, 'Computer Engineering, University.'],
    [undefined, undefined, undefined],
  ])('describes %j and %j', (current, studies, expected) => {
    expect(profileDescription(current, studies, 'at')).toBe(expected);
  });
});
