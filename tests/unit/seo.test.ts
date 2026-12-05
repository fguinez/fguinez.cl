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
    [{ route: 'home' }, 'es', '/og/es/home.png'],
    [{ route: 'experience' }, 'en', '/og/en/experience.png'],
    [{ route: 'project', slug: 'quevotaron' }, 'es', '/og/es/project-quevotaron.png'],
    [{ route: 'notFound' }, 'en', '/og/en/not-found.png'],
  ] as const)('maps %o in %s to %s', (page, locale, expected) => {
    expect(ogImagePath(page, locale)).toBe(expected);
  });

  it('gives every page, the 404 included, an absolute card URL', () => {
    expect(buildMeta(base).openGraph.image).toBe('https://fguinez.cl/og/en/experience.png');
    expect(buildMeta({ ...base, page: { route: 'notFound' } }).openGraph.image).toBe(
      'https://fguinez.cl/og/en/not-found.png',
    );
  });
});
