import type { Locale } from './locales.ts';
import { en } from './ui/en.ts';
import { es } from './ui/es.ts';
import type { UiDictionary } from './ui/types.ts';

export * from './locales.ts';
export * from './routes.ts';
export type { UiDictionary } from './ui/types.ts';

const dictionaries: Record<Locale, UiDictionary> = { es, en };

export function uiFor(locale: Locale): UiDictionary {
  return dictionaries[locale];
}
