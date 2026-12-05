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
  const duringStudies: RouteEntry = { place: 'Campus job', title: 'TA', start: '2019-07', end: '2019-12' };
  const firstJob: RouteEntry = { place: 'Lab', title: 'Developer', start: '2022-08', end: '2023-06' };

  it('names every station by its place and covers every year after the studies', () => {
    const route = buildRoute([university, school], [currentJob, duringStudies, pastJob, firstJob]);

    expect(route.map((s) => [s.name, s.city, s.section, s.current])).toEqual([
      ['School', 'Temuco', 'education', false],
      ['University', 'Santiago', 'education', false],
      ['Lab', 'Santiago', 'work', false],
      ['Company', 'Santiago', 'work', true],
    ]);
  });

  it('joins consecutive roles at one organization into one station', () => {
    const route = buildRoute([university], [pastJob, firstJob]);

    expect(route[1]).toMatchObject({
      name: 'Lab',
      titles: ['Developer', 'Tech Lead'],
      start: '2022-08',
      end: '2024-05',
      current: false,
    });
  });

  it.each([
    [undefined, '2025-01', undefined, true],
    ['2025-01', undefined, undefined, true],
    ['2023-01', '2022-01', '2023-01', false],
  ])('a joined station ending %s and %s ends %s', (firstEnd, secondEnd, end, current) => {
    const first: RouteEntry = { place: 'Lab', title: 'A', start: '2020-01', end: firstEnd };
    const second: RouteEntry = { place: 'Lab', title: 'B', start: '2021-01', end: secondEnd };

    expect(buildRoute([], [first, second])).toMatchObject([{ end, current }]);
  });

  it('takes the city from a later role when the first has none', () => {
    const { location: _omitted, ...noCity } = firstJob;

    expect(buildRoute([], [noCity, { ...pastJob, location: 'Valparaíso, Chile' }])[0]?.city).toBe(
      'Valparaíso',
    );
  });

  it('keeps only the studies while the last one is ongoing', () => {
    const { end: _omitted, ...studying } = university;

    expect(buildRoute([studying], [currentJob]).map((s) => s.name)).toEqual(['University']);
  });

  it('lists every position without studies', () => {
    expect(buildRoute([], [duringStudies, currentJob]).map((s) => s.name)).toEqual(['Campus job', 'Company']);
  });

  it('is empty without content', () => {
    expect(buildRoute([], [])).toEqual([]);
  });
});
