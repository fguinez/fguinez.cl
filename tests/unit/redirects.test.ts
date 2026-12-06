import { describe, expect, it } from 'vitest';
import { countRedirectRules, MAX_STATIC_REDIRECTS, trailingSlashRedirects } from '../../src/lib/redirects.ts';

describe('trailingSlashRedirects', () => {
  it('redirects the slash-less and index.html forms of each page permanently', () => {
    const rules = trailingSlashRedirects(['/contacto/', '/en/projects/demo/']);

    expect(rules).toEqual([
      '/contacto /contacto/ 301',
      '/contacto/index.html /contacto/ 301',
      '/en/projects/demo /en/projects/demo/ 301',
      '/en/projects/demo/index.html /en/projects/demo/ 301',
    ]);
  });

  it('gives the home page only its index.html rule', () => {
    expect(trailingSlashRedirects(['/'])).toEqual(['/index.html / 301']);
  });

  it('skips duplicates and paths that are not directory pages', () => {
    expect(trailingSlashRedirects(['/en/', '/en/', '/en/404.html', 'relative/'])).toEqual([
      '/en /en/ 301',
      '/en/index.html /en/ 301',
    ]);
  });

  it("refuses to exceed Cloudflare's static redirect limit", () => {
    const paths = Array.from({ length: MAX_STATIC_REDIRECTS / 2 + 1 }, (_, i) => `/p${i}/`);

    expect(() => trailingSlashRedirects(paths)).toThrow(/exceed/);
  });

  it('counts the rules already in the file against the limit', () => {
    const paths = Array.from({ length: MAX_STATIC_REDIRECTS / 2 }, (_, i) => `/p${i}/`);

    expect(() => trailingSlashRedirects(paths, 2)).toThrow(/2002 redirects exceed/);
  });
});

describe('countRedirectRules', () => {
  it('counts only lines that are neither blank nor comments', () => {
    const file = '# comment\n/404 / 301\n\n  # indented comment\n/en/404 /en/ 301\n';

    expect(countRedirectRules(file)).toBe(2);
  });
});
