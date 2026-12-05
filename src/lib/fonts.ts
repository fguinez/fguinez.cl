/** An inclusive range of Unicode code points. */
export type CodePointRange = readonly [first: number, last: number];

/**
 * The characters kept in the self-hosted B612 and B612 Mono subsets: printable
 * ASCII, Latin-1 (Spanish accents, ñ, ü, ¿, ¡, «», the no-break space) and the
 * typographic punctuation Spanish and English text uses. `pnpm fonts` cuts the
 * files to this set and the `@font-face` rules declare it as `unicode-range`.
 */
export const fontRanges: readonly CodePointRange[] = [
  [0x20, 0x7e],
  [0xa0, 0xff],
  [0x2013, 0x2014],
  [0x2018, 0x201a],
  [0x201c, 0x201e],
  [0x2022, 0x2022],
  [0x2026, 0x2026],
  [0x2039, 0x203a],
  [0x20ac, 0x20ac],
];

/** Every code point in `ranges`, in order. */
export function codePoints(ranges: readonly CodePointRange[]): number[] {
  return ranges.flatMap(([first, last]) =>
    Array.from({ length: last - first + 1 }, (_, index) => first + index),
  );
}

/** The CSS `unicode-range` value for `ranges`, e.g. `U+20-7E, U+2026`. */
export function formatUnicodeRange(ranges: readonly CodePointRange[]): string {
  const hex = (codePoint: number) => codePoint.toString(16).toUpperCase();
  return ranges
    .map(([first, last]) => (first === last ? `U+${hex(first)}` : `U+${hex(first)}-${hex(last)}`))
    .join(', ');
}

/**
 * The distinct characters of `text` outside `ranges`, in order of first
 * appearance. Line breaks and tabs are layout, not glyphs, and never count.
 */
export function uncoveredCharacters(text: string, ranges: readonly CodePointRange[]): string[] {
  const covered = (codePoint: number) =>
    ranges.some(([first, last]) => codePoint >= first && codePoint <= last);
  const missing = new Set<string>();
  for (const character of text) {
    const codePoint = character.codePointAt(0) ?? 0;
    if (!/[\n\r\t]/.test(character) && !covered(codePoint)) missing.add(character);
  }
  return [...missing];
}
