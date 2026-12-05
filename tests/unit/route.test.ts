import { describe, expect, it } from 'vitest';
import { buildRoute, cityOf, type RouteEntry } from '../../src/lib/route.ts';

describe('cityOf', () => {
  it.each([
    ['Temuco, Chile', 'Temuco'],
    ['Santiago', 'Santiago'],
    ['  Valparaíso , Chile', 'Valparaíso'],
    [', Chile', undefined],
    [undefined, undefined],
  ])('cityOf(%j) is %j', (location, expected) => {
    expect(cityOf(location)).toBe(expected);
  });
});

const school: RouteEntry = {
  place: 'School',
  title: 'Secondary',
  start: '2004',
  end: '2015',
  location: 'Temuco, Chile',
};
const university: RouteEntry = {
  place: 'University',
  title: 'Engineering',
  start: '2016',
  end: '2022',
  location: 'Santiago, Chile',
};
const pastJob: RouteEntry = {
  place: 'Lab',
  title: 'Tech Lead',
  start: '2023-07',
  end: '2024-05',
  location: 'Santiago, Chile',
};
const currentJob: RouteEntry = {
  place: 'Company',
  title: 'Engineer',
  start: '2024-05',
  location: 'Santiago, Chile',
};

describe('buildRoute', () => {
  it('runs from the first study, named by city, to the current position', () => {
    const route = buildRoute([university, school], [pastJob, currentJob]);

    expect(route.map((s) => [s.name, s.section, s.current])).toEqual([
      ['Temuco', 'education', false],
      ['University', 'education', false],
      ['Santiago', 'work', true],
    ]);
    expect(route[2]).toMatchObject({ title: 'Engineer', place: 'Company', start: '2024-05', end: undefined });
  });

  it('prefers an ongoing position over a later finished one', () => {
    const later: RouteEntry = { ...pastJob, start: '2025-01', end: '2025-06', place: 'Later' };

    const route = buildRoute([], [currentJob, later]);

    expect(route.map((s) => s.place)).toEqual(['Company']);
  });

  it('ends at the latest position when none is ongoing', () => {
    const earlier: RouteEntry = { ...pastJob, start: '2020-01', end: '2020-06', place: 'Earlier' };

    const route = buildRoute([], [pastJob, earlier]);

    expect(route.map((s) => [s.place, s.current])).toEqual([['Lab', false]]);
  });

  it('keeps the first ongoing position when another one starts earlier', () => {
    const olderOngoing: RouteEntry = { ...currentJob, start: '2020-01', place: 'Older' };

    expect(buildRoute([], [currentJob, olderOngoing]).map((s) => s.place)).toEqual(['Company']);
    expect(buildRoute([], [olderOngoing, currentJob]).map((s) => s.place)).toEqual(['Company']);
  });

  it('falls back to the place when an entry has no location', () => {
    const { location: _a, ...noCity } = school;
    const { location: _b, ...remote } = currentJob;

    expect(buildRoute([noCity], [remote]).map((s) => s.name)).toEqual(['School', 'Company']);
  });

  it('is empty without content', () => {
    expect(buildRoute([], [])).toEqual([]);
  });
});
