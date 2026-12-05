import { describe, expect, it } from 'vitest';
import { buildMeta, type MetaInput, ogImagePath } from '../../src/lib/seo.ts';

const base: MetaInput = {
  site: new URL('https://fguinez.cl'),
  siteName: 'fguinez.cl',
  locale: 'en',
  page: { route: 'experience' },
  title: 'Experience',
  description: 'A description',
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

  it('keeps the 404 page out of the index, without canonical or alternates', () => {
    const meta = buildMeta({ ...base, page: { route: 'notFound' } });

    expect(meta.robots).toBe('noindex');
    expect(meta.canonical).toBeUndefined();
    expect(meta.alternates).toEqual([]);
    expect(meta.openGraph.url).toBeUndefined();
  });
});

describe('ogImagePath', () => {
  it.each([
    [{ route: 'home' } as const, 'es', '/og/es-home.png'],
    [{ route: 'experience' } as const, 'en', '/og/en-experience.png'],
    [{ route: 'project', slug: 'atlas' } as const, 'en', '/og/en-projects.png'],
    [{ route: 'notFound' } as const, 'es', '/og/es-home.png'],
  ])('%j in %s uses %s', (page, locale, expected) => {
    expect(ogImagePath(page, locale as 'es' | 'en')).toBe(expected);
  });
});

describe('buildMeta Open Graph image', () => {
  it('points at the absolute 1200 × 630 image of the page, described by its title', () => {
    const { image } = buildMeta(base).openGraph;

    expect(image).toEqual({
      url: 'https://fguinez.cl/og/en-experience.png',
      width: 1200,
      height: 630,
      alt: 'Experience · fguinez.cl',
    });
  });

  it('gives the 404 page the home image', () => {
    const meta = buildMeta({ ...base, page: { route: 'notFound' } });

    expect(meta.openGraph.image.url).toBe('https://fguinez.cl/og/en-home.png');
  });
});
