import type { YearMonth } from './dates.ts';

/** Where a station's facts are listed in full on the experience page. */
export type RouteSection = 'education' | 'work';

/** A study or a position, reduced to what the route needs. */
export interface RouteEntry {
  /** Institution or organization. */
  place: string;
  /** Program or role. */
  title: string;
  start: YearMonth;
  end?: YearMonth | undefined;
  location?: string | undefined;
}

export interface Station {
  /** The name on the station sign: a city, or the institution itself. */
  name: string;
  title: string;
  place: string;
  start: YearMonth;
  end?: YearMonth | undefined;
  section: RouteSection;
  /** True for the terminus while the position is ongoing. */
  current: boolean;
}

/** `Temuco, Chile` → `Temuco`. */
export function cityOf(location: string | undefined): string | undefined {
  const city = location?.split(',')[0]?.trim();
  return city === '' ? undefined : city;
}

function byStart(a: RouteEntry, b: RouteEntry): number {
  return a.start.localeCompare(b.start);
}

function station(entry: RouteEntry, name: string, section: RouteSection): Station {
  return {
    name,
    title: entry.title,
    place: entry.place,
    start: entry.start,
    end: entry.end,
    section,
    current: entry.end === undefined,
  };
}

/**
 * The home page's line, oldest first: the first study is the origin, named by
 * its city; later studies are named by their institution; the terminus is the
 * ongoing position (or the latest one), named by its city.
 */
export function buildRoute(education: readonly RouteEntry[], work: readonly RouteEntry[]): Station[] {
  const [origin, ...studies] = [...education].sort(byStart);
  const stations: Station[] = [];
  if (origin !== undefined) {
    stations.push(station(origin, cityOf(origin.location) ?? origin.place, 'education'));
  }
  for (const study of studies) stations.push(station(study, study.place, 'education'));

  const terminus = [...work].sort(byStart).reduce<RouteEntry | undefined>((latest, entry) => {
    if (latest === undefined) return entry;
    if (latest.end === undefined && entry.end !== undefined) return latest;
    if (entry.end === undefined && latest.end !== undefined) return entry;
    return entry.start >= latest.start ? entry : latest;
  }, undefined);
  if (terminus !== undefined) {
    stations.push(station(terminus, cityOf(terminus.location) ?? terminus.place, 'work'));
  }
  return stations;
}
