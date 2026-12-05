import { describe, expect, it } from 'vitest';
import { buildMeta, type MetaInput, ogImagePath } from '../../src/lib/seo.ts';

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
