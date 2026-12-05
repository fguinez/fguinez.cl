/** Which side of a dual in-line package a pin sits on, seen from above. */
export type PinSide = 'left' | 'right';

export interface PinSlot {
  /** 1-based pin number. */
  number: number;
  side: PinSide;
  /** 1-based row from the top of the package. */
  row: number;
}

export interface DipLayout {
  rows: number;
  slots: PinSlot[];
}

/**
 * Places `count` pins on a dual in-line package, numbered the standard way:
 * down the left side from the pin-1 notch, then up the right side. An odd
 * count gets one extra slot, which the caller marks as not connected.
 */
export function dipLayout(count: number): DipLayout {
  if (!Number.isInteger(count) || count < 1) {
    throw new RangeError(`A package needs at least one pin, got ${count}`);
  }
  const total = count + (count % 2);
  const rows = total / 2;
  const slots = Array.from({ length: total }, (_, index): PinSlot => {
    const number = index + 1;
    return number <= rows
      ? { number, side: 'left', row: number }
      : { number, side: 'right', row: total - number + 1 };
  });
  return { rows, slots };
}
