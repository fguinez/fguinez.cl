import { describe, expect, it } from 'vitest';
import { localizedPageForPath, pageForPath, pageSources, sitemapLinks } from '../../src/lib/sitemap.ts';

const site = new URL('https://fguinez.cl');

describe('pageForPath', () => {
  it.each([
    ['/', { route: 'home' }],
    ['/en/', { route: 'home' }],
    ['/experiencia/', { route: 'experience' }],
    ['/en/experience/', { route: 'experience' }],
    ['/contacto/', { route: 'contact' }],
    ['/en/contact/', { route: 'contact' }],
    ['/proyectos/', { route: 'projects' }],
    ['/proyectos/demo/', { route: 'project', slug: 'demo' }],
    ['/en/projects/demo/', { route: 'project', slug: 'demo' }],
  ])('maps %s to its page', (path, page) => {
    expect(pageForPath(path)).toEqual(page);
  });

  it.each(['/404/', '/en/nope/', '/proyectos/a/b/', '/experiencia'])('ignores %s', (path) => {
    expect(pageForPath(path)).toBeUndefined();
  });
});

describe('localizedPageForPath', () => {
  it.each([
    ['/', { page: { route: 'home' }, locale: 'es' }],
    ['/en/', { page: { route: 'home' }, locale: 'en' }],
    ['/en/projects/demo/', { page: { route: 'project', slug: 'demo' }, locale: 'en' }],
  ])('gives the page and language of %s', (path, expected) => {
    expect(localizedPageForPath(path)).toEqual(expected);
  });

  it('ignores paths outside the routes', () => {
    expect(localizedPageForPath('/404/')).toBeUndefined();
  });
});

describe('pageSources', () => {
  it('lists the view, dictionary and content of a page in its own language only', () => {
    const sources = pageSources({ route: 'home' }, 'en');

    expect(sources).toEqual([
      'src/components/views/HomeView.astro',
      'src/lib/i18n/ui/en.ts',
      'src/content/profile/en.yaml',
      'src/content/experience/en/',
      'src/content/education/en/',
      'src/content/links/',
      'src/content/projects/en/',
    ]);
  });

  it('adds research and skills to the experience page', () => {
    const sources = pageSources({ route: 'experience' }, 'es');

    expect(sources).toEqual(
      expect.arrayContaining(['src/content/research/es/', 'src/content/skills/es.yaml']),
    );
  });

  it('dates a project by its own entry, not by the other projects', () => {
    const sources = pageSources({ route: 'project', slug: 'demo' }, 'es', 'tests/fixtures/projects-3');

    expect(sources).toContain('tests/fixtures/projects-3/es/demo.md');
    expect(sources).not.toContain('tests/fixtures/projects-3/es/');
  });

  it.each([
    [{ route: 'contact' }, 'ContactView'],
    [{ route: 'projects' }, 'ProjectsView'],
    [{ route: 'colophon' }, 'ColophonView'],
  ] as const)('starts %o with its view', (page, view) => {
    expect(pageSources(page, 'es')[0]).toBe(`src/components/views/${view}.astro`);
  });

  it('dates the colophon by its own data file', () => {
    expect(pageSources({ route: 'colophon' }, 'en')).toContain('src/content/colophon/en.yaml');
  });

  it('never lists styles, shared components or docs', () => {
    const sources = pageSources({ route: 'experience' }, 'es');

    expect(sources.some((path) => /^(docs|src\/styles)\/|^src\/components\/[^v]/.test(path))).toBe(false);
  });
});

describe('sitemapLinks', () => {
  it.each([
    ['https://fguinez.cl/contacto/', '/contacto/', '/en/contact/'],
    ['https://fguinez.cl/en/experience/', '/experiencia/', '/en/experience/'],
    ['https://fguinez.cl/en/projects/demo/', '/proyectos/demo/', '/en/projects/demo/'],
  ])('pairs %s with its localized counterpart', (url, es, en) => {
    expect(sitemapLinks(url, site)).toEqual([
      { lang: 'es-CL', url: `https://fguinez.cl${es}` },
      { lang: 'en', url: `https://fguinez.cl${en}` },
      { lang: 'x-default', url: `https://fguinez.cl${es}` },
    ]);
  });

  it('gives unknown URLs no links', () => {
    expect(sitemapLinks('https://fguinez.cl/en/404/', site)).toEqual([]);
  });
});
