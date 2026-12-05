import type { YearMonth } from './dates.ts';

/**
 * The home page draws the career as a river basin read north-up: it rises in
 * the oldest entry, at the bottom, and every entry joins the channel on its
 * way to today, at the top. Work and studies run along the main channel;
 * research, activities and projects join as tributaries.
 */
export type StreamKind = 'work' | 'education' | 'research' | 'extracurricular' | 'project';

export interface Stream {
  kind: StreamKind;
  start?: YearMonth | undefined;
  end?: YearMonth | undefined;
}

/** Channel width steps, from the headwaters (1) to the mouth (`FLOW_LEVELS`). */
export const FLOW_LEVELS = 5;

export interface Station<T> {
  type: 'station';
  item: T;
  /** Main channel (work, studies) or a tributary (research, activities, projects). */
  channel: 'main' | 'tributary';
  /** How wide the channel is here, from 1 to `FLOW_LEVELS`. */
  flow: number;
}

export interface Town {
  type: 'town';
  name: string;
  start: YearMonth;
  /** Channel width where the town sits. */
  flow: number;
}

export type Reach<T> = Station<T> | Town;

export interface Basin<T> {
  /** Newest first: the mouth comes first, the headwaters last. */
  reaches: Reach<T>[];
  /** Entries without a start date cannot be placed on the channel. */
  undated: T[];
}

export interface Settlement {
  location?: string | undefined;
  start: YearMonth;
}

export function channelOf(kind: StreamKind): Station<unknown>['channel'] {
  return kind === 'work' || kind === 'education' ? 'main' : 'tributary';
}

/** `Temuco, Chile` is `Temuco`: the town, without the country. */
export function townName(location: string): string {
  return (location.split(',')[0] ?? location).trim();
}

/** Newest junction first; at the same start, the longer-running entry first. */
function byJunction(a: Stream & { start: YearMonth }, b: Stream & { start: YearMonth }): number {
  if (a.start !== b.start) return b.start.localeCompare(a.start);
  return (b.end ?? '9999').localeCompare(a.end ?? '9999');
}

/**
 * Places every dated entry on the channel and marks where it enters each town.
 * `settlements` are where the person lived (their studies); a town marker sits
 * just upstream of the first entry that starts there.
 */
export function buildBasin<T extends Stream>(
  items: readonly T[],
  settlements: readonly Settlement[],
): Basin<T> {
  const dated = items
    .filter((item): item is T & { start: YearMonth } => item.start !== undefined)
    .sort(byJunction);
  const undated = items.filter((item) => item.start === undefined);

  const towns: Omit<Town, 'flow'>[] = [];
  for (const { location, start } of [...settlements].sort((a, b) => a.start.localeCompare(b.start))) {
    if (location === undefined) continue;
    const name = townName(location);
    if (towns.at(-1)?.name !== name) towns.push({ type: 'town', name, start });
  }
  const newestTowns = towns.reverse();

  const reaches: Reach<T>[] = dated.flatMap((item, index) => {
    const flow = Math.ceil(((dated.length - index) / dated.length) * FLOW_LEVELS);
    const station: Station<T> = { type: 'station', item, channel: channelOf(item.kind), flow };
    const nextStart = dated[index + 1]?.start;
    const entered = newestTowns.filter(
      (town) => town.start <= item.start && (nextStart === undefined || nextStart < town.start),
    );
    return [station, ...entered.map((town) => ({ ...town, flow }))];
  });
  return { reaches, undated };
}
