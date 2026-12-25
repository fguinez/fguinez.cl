import { fc, test } from '@fast-check/vitest';
import { describe, expect, it } from 'vitest';
import {
  type AxisColumn,
  breakCentres,
  type DatedItem,
  gridPath,
  isDated,
  signal,
  timingAxis,
} from '../../src/lib/timing.ts';

const year = (value: number): AxisColumn => ({ kind: 'year', year: value });

describe('isDated', () => {
  it('drops items without a start', () => {
    const items = [{ id: 'dated', start: '2020' }, { id: 'undated' }];

    const dated = items.filter(isDated);

    expect(dated).toEqual([{ id: 'dated', start: '2020' }]);
  });
});

describe('timingAxis', () => {
  it('has no columns without items', () => {
    const axis = timingAxis([]);

    expect(axis).toEqual({ columns: [], width: 0 });
  });

  it('keeps one or two quiet years between dates', () => {
    const axis = timingAxis([{ start: '2016', end: '2019-02' }]);

    expect(axis).toEqual({ columns: [year(2016), year(2017), year(2018), year(2019)], width: 48 });
  });

  it('cuts three or more quiet years into one break', () => {
    const axis = timingAxis([{ start: '2004', end: '2015' }]);

    expect(axis.columns).toEqual([year(2004), { kind: 'break', from: 2005, to: 2014 }, year(2015)]);
  });

  it('ends in an open column, not today, while an item is current', () => {
    const axis = timingAxis([{ start: '2023-07', end: '2024-05' }, { start: '2024-05' }]);

    expect(axis.columns).toEqual([year(2023), year(2024), { kind: 'open' }]);
  });
});

describe('gridPath and breakCentres', () => {
  it('draw a line per column and find the middle of each break', () => {
    const axis = timingAxis([{ start: '2004', end: '2015' }]);

    const drawn = { grid: gridPath(axis), breaks: breakCentres(axis) };

    expect(drawn).toEqual({ grid: 'M0 0V1M12 0V1M24 0V1', breaks: [18] });
  });
});

describe('signal', () => {
  it('slopes each edge across its month', () => {
    const item = { start: '2022-08', end: '2022-12' };

    const drawn = signal(item, timingAxis([item]));

    expect(drawn).toEqual({
      outline: 'M0 11H7L8 3H11L12 11H12',
      body: 'M7 11L8 3H11L12 11Z',
      hatch: '',
      arrow: '',
    });
  });

  it('hatches the whole year of a date known only by its year', () => {
    const item = { start: '2016', end: '2018' };

    const drawn = signal(item, timingAxis([item]));

    expect(drawn.outline).toBe('M0 11H12M0 3H12H36M24 11H36');
    expect(drawn.body).toBe('M12 11L12 3H24L24 11Z');
    expect(drawn.hatch).toBe(
      'M0 11L2 3M2 11L4 3M4 11L6 3M6 11L8 3M8 11L10 3M10 11L12 3' +
        'M24 3L26 11M26 3L28 11M28 3L30 11M30 3L32 11M32 3L34 11M34 3L36 11',
    );
  });

  it.each([
    ['2017', '2017', 'M0 11H12M0 3H12'],
    ['2017', '2017-06', 'M0 11H12M0 3H12'],
    ['2017-03', '2017-03', 'M0 11H12M2 3H3'],
  ])('leaves %s to %s as one band with no certain stretch', (start, end, outline) => {
    const item = { start, end };

    const drawn = signal(item, timingAxis([item]));

    expect(drawn).toMatchObject({ outline, body: '', arrow: '' });
    expect(drawn.hatch).not.toBe('');
  });

  it('ends a current item in an arrow at the end of the axis', () => {
    const item = { start: '2024-05' };

    const drawn = signal(item, timingAxis([item]));

    expect(drawn).toEqual({
      outline: 'M0 11H4L5 3H24',
      body: 'M4 11L5 3H24V11Z',
      hatch: '',
      arrow: 'M21 0L24 3L21 6',
    });
  });

  it('hands over without an overlap when one item ends in the month the next starts', () => {
    const before = { start: '2023-07', end: '2024-05' };
    const after = { start: '2024-05' };
    const axis = timingAxis([before, after]);

    const drawn = [before, after].map((item) => signal(item, axis).outline);

    expect(drawn).toEqual(['M0 11H6L7 3H16L17 11H36', 'M0 11H16L17 3H36']);
  });

  it('rejects malformed dates and dates off the axis', () => {
    const axis = timingAxis([{ start: '2020' }]);

    expect(() => timingAxis([{ start: 'soon' }])).toThrow(RangeError);
    expect(() => signal({ start: '2021' }, axis)).toThrow('2021 is not on the axis');
  });
});

const date = fc
  .tuple(fc.integer({ min: 1950, max: 2050 }), fc.option(fc.integer({ min: 1, max: 12 }), { nil: undefined }))
  .map(([y, m]) => (m === undefined ? String(y) : `${y}-${String(m).padStart(2, '0')}`));
const item: fc.Arbitrary<DatedItem> = fc
  .record({ start: date, end: fc.option(date, { nil: undefined }) })
  .filter(({ start, end }) => end === undefined || end >= start);

describe('timing properties', () => {
  test.prop([fc.array(item, { minLength: 1 })])('covers every year once and in order', (items) => {
    const { columns } = timingAxis(items);

    const covered = columns.flatMap((column) => {
      if (column.kind === 'year') return [column.year];
      if (column.kind === 'open') return [];
      return Array.from({ length: column.to - column.from + 1 }, (_, i) => column.from + i);
    });
    expect(covered).toEqual(covered.map((_, i) => (covered[0] ?? 0) + i));
  });

  test.prop([fc.array(item, { minLength: 1 })])('keeps every waveform on the axis', (items) => {
    const axis = timingAxis(items);

    const xs = items.flatMap((entry) => {
      const { outline, body, hatch, arrow } = signal(entry, axis);
      return [...(outline + body + hatch + arrow).matchAll(/[MLH]([\d.-]+)/g)].map(([, x]) => Number(x));
    });
    expect(xs.every((x) => x >= 0 && x <= axis.width + 1e-9)).toBe(true);
  });
});
