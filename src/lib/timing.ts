import type { YearMonth } from './dates.ts';

/**
 * Geometry of a career timing diagram: one waveform per item, low before and
 * after it and high while it lasts. A date is drawn as wide as it is
 * uncertain: an edge takes its whole month, or its whole year when only the
 * year is known.
 */

const MONTHS = 12;

/** Quiet years in a row that the axis cuts out and marks as a break. */
const MIN_BREAK_YEARS = 3;

/** Slanted strokes that hatch the band of a date known only by its year. */
const HATCH_STROKES = 6;

/** Drawing height and the two signal levels, in the same units as the paths. */
export const SIGNAL_HEIGHT = 12;
const HIGH = 3;
const LOW = 11;

export interface TimingItem {
  start?: YearMonth | undefined;
  /** Absent while the item is current. */
  end?: YearMonth | undefined;
}

export type DatedItem<T extends TimingItem = TimingItem> = T & { start: YearMonth };

/** One column of the axis; all are as wide as a year. */
export type AxisColumn =
  | { kind: 'year'; year: number }
  /** Years, both included, in which nothing starts or ends. */
  | { kind: 'break'; from: number; to: number }
  /** Room after the last dated year for the arrows of current items. */
  | { kind: 'open' };

export interface TimingAxis {
  columns: readonly AxisColumn[];
  width: number;
}

/** SVG path data for one waveform. */
export interface Signal {
  outline: string;
  /** The area under the stretch that is certain. */
  body: string;
  /** Strokes over dates known only by their year; empty when there are none. */
  hatch: string;
  /** Head of the open arrow; empty once the item has ended. */
  arrow: string;
}

interface Edge {
  year: number;
  /** Months from January to the start of the edge. */
  offset: number;
  /** How long the edge may take, in months. */
  length: number;
}

interface Span {
  from: number;
  to: number;
  exact: boolean;
}

export function isDated<T extends TimingItem>(item: T): item is DatedItem<T> {
  return item.start !== undefined;
}

function edge(value: YearMonth): Edge {
  const match = /^(\d{4})(?:-(0[1-9]|1[0-2]))?$/.exec(value);
  if (match === null) throw new RangeError(`Invalid year-month: ${value}`);
  const [, year, month] = match;
  return month === undefined
    ? { year: Number(year), offset: 0, length: MONTHS }
    : { year: Number(year), offset: Number(month) - 1, length: 1 };
}

/** The years in which something starts or ends, plus breaks and room for arrows. */
export function timingAxis(items: readonly DatedItem[]): TimingAxis {
  const dates = items.flatMap(({ start, end }) => (end === undefined ? [start] : [start, end]));
  const years = [...new Set(dates.map((date) => edge(date).year))].sort((a, b) => a - b);
  const columns = years.flatMap((year, index): AxisColumn[] => {
    const from = (years[index - 1] ?? year - 1) + 1;
    const quiet = Array.from({ length: year - from }, (_, i) => from + i);
    const between: AxisColumn[] =
      quiet.length < MIN_BREAK_YEARS
        ? quiet.map((y) => ({ kind: 'year', year: y }))
        : [{ kind: 'break', from, to: year - 1 }];
    return [...between, { kind: 'year', year }];
  });
  if (items.some(({ end }) => end === undefined)) columns.push({ kind: 'open' });
  return { columns, width: columns.length * MONTHS };
}

/** The left side of every column, for the grid behind the waveforms. */
export function gridPath({ columns }: TimingAxis): string {
  return columns.map((_, index) => `M${index * MONTHS} 0V1`).join('');
}

/** The middle of each break, where the waveforms are cut. */
export function breakCentres({ columns }: TimingAxis): number[] {
  return columns.flatMap(({ kind }, index) => (kind === 'break' ? [(index + 0.5) * MONTHS] : []));
}

function place(value: YearMonth, { columns }: TimingAxis): Span {
  const { year, offset, length } = edge(value);
  const index = columns.findIndex((column) => column.kind === 'year' && column.year === year);
  if (index === -1) throw new RangeError(`${value} is not on the axis`);
  const from = index * MONTHS + offset;
  return { from, to: from + length, exact: length === 1 };
}

function strokes({ from, to }: Pick<Span, 'from' | 'to'>, start: number, end: number): string {
  const step = (to - from) / HATCH_STROKES;
  return Array.from(
    { length: HATCH_STROKES },
    (_, i) => `M${from + i * step} ${start}L${from + (i + 1) * step} ${end}`,
  ).join('');
}

/** The waveform of one item on `axis`, which must have been made with that item. */
export function signal(item: DatedItem, axis: TimingAxis): Signal {
  const { width } = axis;
  const rise = place(item.start, axis);
  const fall = item.end === undefined ? undefined : place(item.end, axis);

  // Start and end share a month or a year: it happened somewhere inside.
  if (fall !== undefined && rise.to > fall.from) {
    const band = { from: rise.from, to: Math.max(rise.to, fall.to) };
    return {
      outline: `M0 ${LOW}H${width}M${band.from} ${HIGH}H${band.to}`,
      body: '',
      hatch: strokes(band, LOW, HIGH) + strokes(band, HIGH, LOW),
      arrow: '',
    };
  }

  const start = rise.exact
    ? `M0 ${LOW}H${rise.from}L${rise.to} ${HIGH}`
    : `M0 ${LOW}H${rise.to}M${rise.from} ${HIGH}H${rise.to}`;
  const end =
    fall === undefined
      ? `H${width}`
      : fall.exact
        ? `H${fall.from}L${fall.to} ${LOW}H${width}`
        : `H${fall.to}M${fall.from} ${LOW}H${width}`;
  const bodyStart = `M${rise.exact ? rise.from : rise.to} ${LOW}L${rise.to} ${HIGH}`;
  const bodyEnd =
    fall === undefined ? `H${width}V${LOW}Z` : `H${fall.from}L${fall.exact ? fall.to : fall.from} ${LOW}Z`;
  return {
    outline: start + end,
    body: bodyStart + bodyEnd,
    hatch:
      (rise.exact ? '' : strokes(rise, LOW, HIGH)) +
      (fall === undefined || fall.exact ? '' : strokes(fall, HIGH, LOW)),
    arrow: fall === undefined ? `M${width - 3} ${HIGH - 3}L${width} ${HIGH}L${width - 3} ${HIGH + 3}` : '',
  };
}
