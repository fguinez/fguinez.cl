import { describe, expect, it } from 'vitest';
import { splitEmphasis } from '../../src/lib/emphasis.ts';

describe('splitEmphasis', () => {
  it.each([
    ['plain text', [{ text: 'plain text', emphasis: false }]],
    [
      'tener *side projects* donde',
      [
        { text: 'tener ', emphasis: false },
        { text: 'side projects', emphasis: true },
        { text: ' donde', emphasis: false },
      ],
    ],
    [
      '*a* and *b*',
      [
        { text: 'a', emphasis: true },
        { text: ' and ', emphasis: false },
        { text: 'b', emphasis: true },
      ],
    ],
    ['a lone * stays', [{ text: 'a lone * stays', emphasis: false }]],
    ['', []],
  ] as const)('splits %j', (text, expected) => {
    const runs = splitEmphasis(text);

    expect(runs).toEqual(expected);
  });
});
