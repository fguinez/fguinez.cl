/** Which side of a dual in-line package a pin sits on, seen from above. */
export type PinSide = 'left' | 'right';

/** The pinout styles define rows for up to this many pins. */
export const MAX_PINS = 16;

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
  if (!Number.isInteger(count) || count < 1 || count > MAX_PINS) {
    throw new RangeError(`A package takes 1 to ${MAX_PINS} pins, got ${count}`);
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

/**
 * The order a reader scans the drawing in: down the left side, then down the
 * right side. Keyboard and screen-reader order follow it; pin numbers stay.
 */
export function readingOrder(slots: readonly PinSlot[]): PinSlot[] {
  return [...slots].sort((a, b) => (a.side === b.side ? a.row - b.row : a.side === 'left' ? -1 : 1));
}
