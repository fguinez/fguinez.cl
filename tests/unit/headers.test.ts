import { describe, expect, it } from 'vitest';
import { buildCsp, inlineHashes, mergeHashes, renderHeaders, sha384 } from '../../scripts/headers.ts';

describe('sha384', () => {
  it('matches the CSP source expression of a known input', () => {
    expect(sha384('')).toBe("'sha384-OLBgp1GsljhM2TJ+sbHjaiH9txEUvgdDTAzHv2P24donTt6/529l+9Ua0vFImLlb'");
  });
});

describe('inlineHashes', () => {
  it('hashes inline scripts and styles but not external or JSON scripts', () => {
    const html = [
      '<script>alert(1)</script>',
      '<script src="/app.js"></script>',
      '<script type="application/ld+json">{}</script>',
      '<style>p{color:red}</style>',
    ].join('');

    const hashes = inlineHashes(html);

    expect(hashes.scripts).toEqual([sha384('alert(1)')]);
    expect(hashes.styles).toEqual([sha384('p{color:red}')]);
  });

  it('finds nothing in a page without inline blocks', () => {
    expect(inlineHashes('<p>Hi</p>')).toEqual({ scripts: [], styles: [] });
  });
});

describe('mergeHashes', () => {
  it('deduplicates and sorts', () => {
    const merged = mergeHashes([
      { scripts: ['b', 'a'], styles: ['x'] },
      { scripts: ['a'], styles: ['x'] },
    ]);

    expect(merged).toEqual({ scripts: ['a', 'b'], styles: ['x'] });
  });
});

describe('buildCsp', () => {
  it('never allows unsafe-inline and denies framing', () => {
    const csp = buildCsp({ scripts: [], styles: [] });

    expect(csp).not.toContain('unsafe-inline');
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("default-src 'none'");
  });

  it('enforces Trusted Types with no policies allowed', () => {
    const csp = buildCsp({ scripts: [], styles: [] });

    expect(csp).toContain("require-trusted-types-for 'script'");
    expect(csp).toContain("trusted-types 'none'");
  });

  it('adds hashes to the matching directive', () => {
    const csp = buildCsp({ scripts: ["'sha384-s'"], styles: ["'sha384-t'"] });

    expect(csp).toContain("script-src 'self' 'sha384-s'");
    expect(csp).toContain("style-src 'self' 'sha384-t'");
  });
});

describe('renderHeaders', () => {
  it('applies HSTS for two years with preload to every path', () => {
    const headers = renderHeaders('default-src none');

    expect(headers.startsWith('/*\n')).toBe(true);
    expect(headers).toContain('Strict-Transport-Security: max-age=63072000; includeSubDomains; preload');
    expect(headers).toContain('Content-Security-Policy: default-src none');
  });

  it('caches fingerprinted assets forever', () => {
    expect(renderHeaders('x')).toContain('/_astro/*\n  Cache-Control: public, max-age=31536000, immutable');
  });

  it('sends no referrer to any destination', () => {
    expect(renderHeaders('x')).toContain('Referrer-Policy: no-referrer\n');
  });

  it.each(['/favicon.svg', '/favicon.ico', '/og/*'])('caches %s for a day without immutable', (path) => {
    expect(renderHeaders('x')).toContain(`${path}\n  Cache-Control: public, max-age=86400\n`);
  });

  it('serves security.txt as UTF-8 plain text cached for a day', () => {
    expect(renderHeaders('x')).toContain(
      '/.well-known/security.txt\n  Content-Type: text/plain; charset=utf-8\n  Cache-Control: public, max-age=86400',
    );
  });

  it('serves the contact card as a UTF-8 vCard download', () => {
    expect(renderHeaders('x')).toContain(
      '/francisco-guinez.vcf\n  Content-Type: text/vcard; charset=utf-8\n  Content-Disposition: attachment; filename="francisco-guinez.vcf"\n',
    );
  });
});
