import { describe, expect, it } from 'vitest';
import { linkHandle, linkText } from '../../src/lib/links.ts';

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
    ['mailto:hi@fguinez.cl', 'hi@fguinez.cl'],
    ['https://www.linkedin.com/in/fhguinez/', 'fhguinez'],
    ['https://github.com/fguinez', 'fguinez'],
    ['https://www.example.com/', 'example.com'],
    ['https://example.com', 'example.com'],
  ])('reduces %s to %s', (url, expected) => {
    expect(linkHandle({ url })).toBe(expected);
  });
});
