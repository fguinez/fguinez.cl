import { describe, expect, it } from 'vitest';
import { dipLayout, readingOrder } from '../../src/lib/pinout.ts';

describe('dipLayout', () => {
  it('numbers down the left side, then up the right side', () => {
    const { rows, slots } = dipLayout(6);

    expect(rows).toBe(3);
    expect(slots).toEqual([
      { number: 1, side: 'left', row: 1 },
      { number: 2, side: 'left', row: 2 },
      { number: 3, side: 'left', row: 3 },
      { number: 4, side: 'right', row: 3 },
      { number: 5, side: 'right', row: 2 },
      { number: 6, side: 'right', row: 1 },
    ]);
  });

  it.each([
    [1, 1, 2],
    [7, 4, 8],
    [8, 4, 8],
    [16, 8, 16],
  ])('fits %i pins in %i rows and %i slots', (count, rows, total) => {
    const layout = dipLayout(count);

    expect(layout.rows).toBe(rows);
    expect(layout.slots).toHaveLength(total);
  });

  it.each([0, -2, 2.5, 17])('rejects %s pins', (count) => {
    expect(() => dipLayout(count)).toThrow(RangeError);
  });
});

describe('readingOrder', () => {
  it('reads the left side top to bottom, then the right side top to bottom', () => {
    const order = readingOrder(dipLayout(6).slots).map((slot) => slot.number);

    expect(order).toEqual([1, 2, 3, 6, 5, 4]);
  });
});
