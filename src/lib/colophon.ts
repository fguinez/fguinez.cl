import { type Locale, languageTags } from './i18n/locales.ts';

/** `YYYY-MM-DD`, as validated by the content schemas. */
export type IsoDate = string;

/** The newest of the given days, or `undefined` when none is given. */
export function latestDate(dates: readonly (IsoDate | undefined)[]): IsoDate | undefined {
  return dates.reduce<IsoDate | undefined>(
    (latest, date) => (date !== undefined && (latest === undefined || date > latest) ? date : latest),
    undefined,
  );
}

/** `2026-12-05` becomes `5 dic 2026` (es) or `Dec 5, 2026` (en). */
export function formatDay(date: IsoDate, locale: Locale): string {
  const [year, month, day] = date.split('-').map(Number);
  if (
    year === undefined ||
    month === undefined ||
    day === undefined ||
    [year, month, day].some(Number.isNaN)
  ) {
    throw new RangeError(`Invalid date: ${date}`);
  }
  return new Intl.DateTimeFormat(languageTags[locale], {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
    .format(Date.UTC(year, month - 1, day))
    .replace('.', '');
}

/** Items grouped under each key, in the order of `keys`, leaving out empty groups. */
export function groupBy<K extends string, T extends { area: K }>(
  keys: readonly K[],
  items: readonly T[],
): { key: K; items: T[] }[] {
  return keys
    .map((key) => ({ key, items: items.filter((item) => item.area === key) }))
    .filter((group) => group.items.length > 0);
}
