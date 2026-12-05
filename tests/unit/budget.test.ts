import { describe, expect, it } from 'vitest';
import { overruns, totalsByExtension } from '../../scripts/budget.ts';

describe('totalsByExtension', () => {
  it('sums gzip sizes per extension', () => {
    const totals = totalsByExtension([
      { path: 'a.css', gzipBytes: 100 },
      { path: 'b.css', gzipBytes: 50 },
      { path: 'c.js', gzipBytes: 10 },
    ]);

    expect(totals).toEqual({ '.css': 150, '.js': 10 });
  });
});

describe('overruns', () => {
  it.each([
    [{ '.css': 100 }, { '.css': 100 }, []],
    [{ '.css': 101 }, { '.css': 100 }, [{ extension: '.css', size: 101, limit: 100 }]],
    [{}, { '.js': 0 }, []],
  ])('totals %j against %j', (totals, budget, expected) => {
    expect(overruns(totals, budget)).toEqual(expected);
  });
});
