import { type Locale, languageTags } from './i18n/locales.ts';

/** A file size in whole kilobytes, e.g. `98 kB`, with a non-breaking space before the unit. */
export function formatKilobytes(bytes: number, locale: Locale): string {
  if (!Number.isFinite(bytes) || bytes < 0) {
    throw new RangeError(`Invalid file size: ${bytes}`);
  }
  return new Intl.NumberFormat(languageTags[locale], {
    style: 'unit',
    unit: 'kilobyte',
    unitDisplay: 'short',
    maximumFractionDigits: 0,
  })
    .format(Math.max(1, Math.round(bytes / 1000)))
    .replace(/\s/g, ' ');
}
