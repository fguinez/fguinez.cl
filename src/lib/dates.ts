import { type Locale, languageTags } from './i18n/locales.ts';

/** `YYYY` or `YYYY-MM`, as validated by the content schemas. */
export type YearMonth = string;

function parse(value: YearMonth): { year: number; month?: number } {
  const [year, month] = value.split('-').map(Number);
  if (year === undefined || Number.isNaN(year)) {
    throw new RangeError(`Invalid year-month: ${value}`);
  }
  return month === undefined ? { year } : { year, month };
}

/** `2021` stays `2021`; `2021-03` becomes `mar 2021` (es) or `Mar 2021` (en). */
export function formatYearMonth(value: YearMonth, locale: Locale): string {
  const { year, month } = parse(value);
  if (month === undefined) return String(year);
  return new Intl.DateTimeFormat(languageTags[locale], {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
    .format(Date.UTC(year, month - 1, 1))
    .replace('.', '');
}

/** A period such as `2019 – 2021`, or `2021 – present` while it is ongoing. */
export function formatPeriod(
  start: YearMonth,
  end: YearMonth | undefined,
  locale: Locale,
  presentLabel: string,
): string {
  const from = formatYearMonth(start, locale);
  const to = end === undefined ? presentLabel : formatYearMonth(end, locale);
  return from === to ? from : `${from} – ${to}`;
}

/** Sorts newest first: ongoing entries, then by end, then by start. */
export function byMostRecent<T extends { start: YearMonth; end?: YearMonth | undefined }>(
  a: T,
  b: T,
): number {
  const endA = a.end ?? '9999';
  const endB = b.end ?? '9999';
  if (endA !== endB) return endB.localeCompare(endA);
  return b.start.localeCompare(a.start);
}

/** For prose: `2024-05` becomes `mayo de 2024` (es) or `May 2024` (en); a year stays as is. */
export function formatMonthYearLong(value: YearMonth, locale: Locale): string {
  const { year, month } = parse(value);
  if (month === undefined) return String(year);
  return new Intl.DateTimeFormat(languageTags[locale], {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(Date.UTC(year, month - 1, 1));
}
