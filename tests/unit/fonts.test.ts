import { readFileSync } from 'node:fs';
import { fc, test } from '@fast-check/vitest';
import { describe, expect, it } from 'vitest';
import { codePoints, fontRanges, formatUnicodeRange, uncoveredCharacters } from '../../src/lib/fonts.ts';

describe('codePoints', () => {
  it('expands inclusive ranges in order', () => {
    const points = codePoints([
      [0x41, 0x43],
      [0x2026, 0x2026],
    ]);

    expect(points).toEqual([0x41, 0x42, 0x43, 0x2026]);
  });
});

describe('formatUnicodeRange', () => {
  it('writes single points without a dash and ranges with one', () => {
    const value = formatUnicodeRange([
      [0x20, 0x7e],
      [0x20ac, 0x20ac],
    ]);

    expect(value).toBe('U+20-7E, U+20AC');
  });

  it('is the unicode-range of every @font-face in fonts.css', () => {
    const css = readFileSync('src/styles/fonts.css', 'utf8');

    const declared = [...css.matchAll(/unicode-range:\s*([^;]+);/g)].map((match) => match[1]);

    expect(declared).toEqual(Array(3).fill(formatUnicodeRange(fontRanges)));
  });
});

describe('uncoveredCharacters', () => {
  it.each([
    ['¿Qué tal? ¡Añoranza, pingüino! «Sí» — “quotes” ‘and’ …', []],
    ['Línea\nnueva\tcon tab', []],
    ['flecha → y emoji 🙂 y → otra', ['→', '🙂']],
  ] as const)('checks %j', (text, expected) => {
    const missing = uncoveredCharacters(text, fontRanges);

    expect(missing).toEqual(expected);
  });

  test.prop([fc.string({ unit: 'binary' })])('never reports a covered character', (text) => {
    const covered = new Set(codePoints(fontRanges));

    const missing = uncoveredCharacters(text, fontRanges);

    expect(missing.every((character) => !covered.has(character.codePointAt(0) ?? -1))).toBe(true);
  });
});
