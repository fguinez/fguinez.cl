import { describe, expect, it } from 'vitest';
import { formatKilobytes } from '../../src/lib/files.ts';

describe('formatKilobytes', () => {
  it.each([
    [103_152, 'es', '103 kB'],
    [117_270, 'en', '117 kB'],
    [1_234_567, 'en', '1,235 kB'],
    [1_234_567, 'es', '1.235 kB'],
    [12, 'en', '1 kB'],
  ] as const)('formats %i bytes in %s as %s', (bytes, locale, expected) => {
    expect(formatKilobytes(bytes, locale)).toBe(expected);
  });

  it.each([-1, Number.NaN])('rejects %s', (bytes) => {
    expect(() => formatKilobytes(bytes, 'en')).toThrow(RangeError);
  });
});
