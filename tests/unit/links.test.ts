import { describe, expect, it } from 'vitest';
import { linkHandle, linkName, linkText } from '../../src/lib/links.ts';

describe('linkText', () => {
  it.each([
    [{ url: 'https://github.com/example/' }, 'github.com/example'],
    [{ url: 'mailto:someone@example.com' }, 'someone@example.com'],
    [{ url: 'https://example.com', label: 'My site' }, 'My site'],
  ])('shows %j as %s', (link, expected) => {
    expect(linkText(link)).toBe(expected);
  });
});

describe('linkHandle', () => {
  it.each([
    ['email', 'mailto:hi@fguinez.cl', 'hi@fguinez.cl'],
    ['email', 'mailto:hi@fguinez.cl?subject=Hola', 'hi@fguinez.cl'],
    ['linkedin', 'https://www.linkedin.com/in/fhguinez/', 'fhguinez'],
    ['github', 'https://github.com/fguinez', 'fguinez'],
    ['github', 'https://github.com/', 'github.com'],
    ['website', 'https://www.example.com/blog/', 'example.com'],
    ['other', 'https://scholar.google.com/citations?user=ABC', 'scholar.google.com'],
  ])('reduces a %s link %s to %s', (kind, url, expected) => {
    expect(linkHandle({ kind, url })).toBe(expected);
  });
});

describe('linkName', () => {
  const brands = { github: 'GitHub', linkedin: 'LinkedIn' };

  it.each([
    [{ kind: 'github', url: 'https://github.com/ana' }, 'GitHub'],
    [{ kind: 'linkedin', url: 'https://www.linkedin.com/in/ana/' }, 'LinkedIn'],
    [{ kind: 'website', url: 'https://www.example.com/blog/' }, 'example.com'],
    [{ kind: 'github', url: 'https://github.com/ana', label: 'My code' }, 'My code'],
    [{ kind: 'website', url: 'https://example.com', label: 'My site' }, 'My site'],
  ])('names %j as %s', (link, expected) => {
    expect(linkName(link, brands)).toBe(expected);
  });
});
