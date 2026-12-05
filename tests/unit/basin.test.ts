import { describe, expect, it } from 'vitest';
import { buildBasin, channelOf, FLOW_LEVELS, type Stream, townName } from '../../src/lib/basin.ts';

interface Item extends Stream {
  id: string;
}

const item = (id: string, kind: Stream['kind'], start?: string, end?: string): Item => ({
  id,
  kind,
  start,
  end,
});

function order(reaches: ReturnType<typeof buildBasin<Item>>['reaches']): string[] {
  return reaches.map((reach) => (reach.type === 'town' ? `town:${reach.name}` : reach.item.id));
}

describe('channelOf', () => {
  it.each([
    ['work', 'main'],
    ['education', 'main'],
    ['research', 'tributary'],
    ['extracurricular', 'tributary'],
    ['project', 'tributary'],
  ] as const)('%s runs along the %s channel', (kind, channel) => {
    expect(channelOf(kind)).toBe(channel);
  });
});

describe('townName', () => {
  it.each([
    ['Temuco, Chile', 'Temuco'],
    ['Santiago', 'Santiago'],
    ['  Valparaíso , Chile', 'Valparaíso'],
  ])('%j is %j', (location, expected) => {
    expect(townName(location)).toBe(expected);
  });
});

describe('buildBasin', () => {
  it('orders stations newest first, longer-running first at the same start', () => {
    const items = [
      item('a', 'work', '2019', '2020'),
      item('b', 'work', '2024-05'),
      item('c', 'work', '2019', '2021'),
    ];

    const { reaches } = buildBasin(items, []);

    expect(order(reaches)).toEqual(['b', 'c', 'a']);
  });

  it('keeps an ongoing entry ahead of a finished one with the same start', () => {
    const items = [item('done', 'work', '2020', '2021'), item('ongoing', 'work', '2020')];

    const { reaches } = buildBasin(items, []);

    expect(order(reaches)).toEqual(['ongoing', 'done']);
  });

  it('sets aside entries without a start date', () => {
    const items = [item('dated', 'research', '2022'), item('undated', 'research')];

    const { reaches, undated } = buildBasin(items, []);

    expect(order(reaches)).toEqual(['dated']);
    expect(undated.map((entry) => entry.id)).toEqual(['undated']);
  });

  it('widens the channel from the headwaters to the mouth', () => {
    const items = Array.from({ length: 10 }, (_, index) => item(`e${index}`, 'work', String(2010 + index)));

    const { reaches } = buildBasin(items, []);
    const flows = reaches.flatMap((reach) => (reach.type === 'station' ? [reach.flow] : []));

    expect(flows[0]).toBe(FLOW_LEVELS);
    expect(flows.at(-1)).toBe(1);
    expect(flows).toEqual([...flows].sort((a, b) => b - a));
  });

  it('marks each town just upstream of the first entry that starts there', () => {
    const items = [
      item('job', 'work', '2024'),
      item('uni', 'education', '2016', '2022'),
      item('debate', 'extracurricular', '2015', '2015'),
      item('school', 'education', '2004', '2015'),
    ];
    const settlements = [
      { location: 'Santiago, Chile', start: '2016' },
      { location: 'Temuco, Chile', start: '2004' },
    ];

    const { reaches } = buildBasin(items, settlements);

    expect(order(reaches)).toEqual(['job', 'uni', 'town:Santiago', 'debate', 'school', 'town:Temuco']);
  });

  it('skips settlements without a location and repeats of the same town', () => {
    const items = [item('b', 'work', '2020'), item('a', 'education', '2010')];
    const settlements = [
      { location: 'Temuco, Chile', start: '2010' },
      { location: 'Temuco', start: '2012' },
      { start: '2020' },
    ];

    const { reaches } = buildBasin(items, settlements);

    expect(order(reaches)).toEqual(['b', 'a', 'town:Temuco']);
  });

  it('labels stations by channel', () => {
    const { reaches } = buildBasin([item('w', 'work', '2020'), item('x', 'extracurricular', '2019')], []);

    expect(reaches.map((reach) => (reach.type === 'station' ? reach.channel : 'town'))).toEqual([
      'main',
      'tributary',
    ]);
  });
});
