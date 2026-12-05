import { stat } from 'node:fs/promises';
import { join } from 'node:path';
import { formatKilobytes } from '../lib/files.ts';
import { cvPath, type Locale } from '../lib/i18n/index.ts';

/** Size of a locale's CV PDF, read at build time from `public/` (builds run from the repo root). */
export async function cvSize(locale: Locale): Promise<string> {
  const { size } = await stat(join(process.cwd(), 'public', cvPath(locale)));
  return formatKilobytes(size, locale);
}
