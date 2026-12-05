import { describe, expect, it } from 'vitest';
import { linkText } from '../../src/lib/links.ts';

describe('linkText', () => {
  it.each([
    [{ url: 'https://github.com/example/' }, 'github.com/example'],
    [{ url: 'mailto:someone@example.com' }, 'someone@example.com'],
    [{ url: 'https://example.com', label: 'My site' }, 'My site'],
  ])('shows %j as %s', (link, expected) => {
    expect(linkText(link)).toBe(expected);
  });
});
