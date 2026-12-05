import { describe, expect, it } from 'vitest';
import { byMostRecent, formatMonthYearLong, formatPeriod, formatYearMonth } from '../../src/lib/dates.ts';

describe('formatYearMonth', () => {
  it.each([
    ['2021', 'es', '2021'],
    ['2021', 'en', '2021'],
    ['2021-03', 'es', 'mar 2021'],
    ['2021-03', 'en', 'Mar 2021'],
    ['2019-12', 'en', 'Dec 2019'],
  ] as const)('formats %s in %s as %s', (value, locale, expected) => {
    expect(formatYearMonth(value, locale)).toBe(expected);
  });

  it('rejects values that are not a year', () => {
    expect(() => formatYearMonth('soon', 'en')).toThrow(RangeError);
  });
});

describe('formatPeriod', () => {
  it.each([
    ['2019', '2021', 'en', '2019 – 2021'],
    ['2021-03', undefined, 'en', 'Mar 2021 – present'],
    ['2021-03', undefined, 'es', 'mar 2021 – actualidad'],
    ['2020', '2020', 'es', '2020'],
  ] as const)('%s to %s in %s reads %s', (start, end, locale, expected) => {
    const present = locale === 'es' ? 'actualidad' : 'present';

    expect(formatPeriod(start, end, locale, present)).toBe(expected);
  });
});

describe('byMostRecent', () => {
  it('puts ongoing entries first, then the latest end, then the latest start', () => {
    const entries = [
      { id: 'old', start: '2015', end: '2017' },
      { id: 'recent-short', start: '2020-06', end: '2021-01' },
      { id: 'current', start: '2022-01' },
      { id: 'recent-long', start: '2018', end: '2021-01' },
    ];

    const sorted = [...entries].sort(byMostRecent).map((entry) => entry.id);

    expect(sorted).toEqual(['current', 'recent-short', 'recent-long', 'old']);
  });
});

describe('formatMonthYearLong', () => {
  it.each([
    ['2024-05', 'es', 'mayo de 2024'],
    ['2024-05', 'en', 'May 2024'],
    ['2019', 'es', '2019'],
  ] as const)('formats %s in %s as %s', (value, locale, expected) => {
    expect(formatMonthYearLong(value, locale)).toBe(expected);
  });
});
