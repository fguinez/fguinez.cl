import { describe, expect, it } from 'vitest';
import { splitLinks } from '../../src/lib/inline-links.ts';

describe('splitLinks', () => {
  it.each([
    ['plain text', [{ text: 'plain text' }]],
    [
      'Tests with [Playwright](https://playwright.dev/) on Linux',
      [
        { text: 'Tests with ' },
        { text: 'Playwright', href: 'https://playwright.dev/' },
        { text: ' on Linux' },
      ],
    ],
    [
      '[a](https://a.example/) and [b](https://b.example/)',
      [
        { text: 'a', href: 'https://a.example/' },
        { text: ' and ' },
        { text: 'b', href: 'https://b.example/' },
      ],
    ],
    [
      '[http](http://insecure.example/) stays text',
      [{ text: '[http](http://insecure.example/) stays text' }],
    ],
    ['a lone [bracket] stays', [{ text: 'a lone [bracket] stays' }]],
    ['', []],
  ] as const)('splits %j', (text, expected) => {
    const runs = splitLinks(text);

    expect(runs).toEqual(expected);
  });
});
