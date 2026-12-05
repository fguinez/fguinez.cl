import { describe, expect, it } from 'vitest';
import { pageForPath, sitemapLinks } from '../../src/lib/sitemap.ts';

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
