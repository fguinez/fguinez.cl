import { describe, expect, it } from 'vitest';
import { formatDay, groupBy, latestDate } from '../../src/lib/colophon.ts';

describe('latestDate', () => {
  it('returns the newest day and skips missing ones', () => {
    const dates = ['2026-01-02', undefined, '2026-12-05', '2025-12-31'];

    const latest = latestDate(dates);

    expect(latest).toBe('2026-12-05');
  });

  it('returns undefined when no day is given', () => {
    expect(latestDate([undefined])).toBeUndefined();
  });
});

describe('formatDay', () => {
  it.each([
    ['es', '5 dic 2026'],
    ['en', 'Dec 5, 2026'],
  ] as const)('formats a day in %s', (locale, expected) => {
    expect(formatDay('2026-12-05', locale)).toBe(expected);
  });

  it('rejects a malformed day', () => {
    expect(() => formatDay('2026-12', 'en')).toThrow(RangeError);
  });
});

describe('groupBy', () => {
  it('keeps the order of the keys and drops empty groups', () => {
    const items = [
      { area: 'b', n: 1 },
      { area: 'a', n: 2 },
      { area: 'b', n: 3 },
    ] as const;

    const groups = groupBy(['a', 'b', 'c'], items);

    expect(groups.map((g) => [g.key, g.items.map((i) => i.n)])).toEqual([
      ['a', [2]],
      ['b', [1, 3]],
    ]);
  });
});
