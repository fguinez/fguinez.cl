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
  /** The institution or organization: every station is named the same way. */
  name: string;
  /** Programs or roles held there, oldest first. */
  titles: string[];
  /** City from the location, shown under the name. */
  city?: string | undefined;
  start: YearMonth;
  end?: YearMonth | undefined;
  section: RouteSection;
  /** True while the study or position is ongoing. */
  current: boolean;
}

/** `Temuco, Chile` → `Temuco`. */
export function cityOf(location: string | undefined): string | undefined {
  const city = location?.split(',')[0]?.trim();
  return city === '' ? undefined : city;
}

function byStart(a: RouteEntry, b: RouteEntry): number {
  return a.start.localeCompare(b.start) || (a.end ?? '9999').localeCompare(b.end ?? '9999');
}

/** The later of two ends, where `undefined` (ongoing) is the latest. */
function laterEnd(a: YearMonth | undefined, b: YearMonth | undefined): YearMonth | undefined {
  if (a === undefined || b === undefined) return undefined;
  return a >= b ? a : b;
}

function station(entry: RouteEntry, section: RouteSection): Station {
  return {
    name: entry.place,
    titles: [entry.title],
    city: cityOf(entry.location),
    start: entry.start,
    end: entry.end,
    section,
    current: entry.end === undefined,
  };
}

/**
 * The home page's line, oldest first and without gaps: every study, then every
 * position that starts once the last study has ended. Consecutive positions at
 * the same organization share one station.
 */
export function buildRoute(education: readonly RouteEntry[], work: readonly RouteEntry[]): Station[] {
  const studies = [...education].sort(byStart);
  const stations = studies.map((study) => station(study, 'education'));
  const lastStudy = studies.at(-1);
  const studiesEnd = lastStudy === undefined ? undefined : (lastStudy.end ?? '9999');

  for (const position of [...work].sort(byStart)) {
    if (studiesEnd !== undefined && position.start < studiesEnd) continue;
    const previous = stations.at(-1);
    if (previous?.section === 'work' && previous.name === position.place) {
      previous.titles.push(position.title);
      previous.end = laterEnd(previous.end, position.end);
      previous.current = previous.end === undefined;
      previous.city ??= cityOf(position.location);
    } else {
      stations.push(station(position, 'work'));
    }
  }
  return stations;
}
