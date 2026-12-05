export const locales = ['es', 'en'] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'es';

/** BCP 47 tags used for `<html lang>` and `hreflang`. */
export const languageTags = {
  es: 'es-CL',
  en: 'en',
} as const satisfies Record<Locale, string>;

/** Open Graph locales, which must be `language_TERRITORY`. */
export const ogLocales = {
  es: 'es_CL',
  en: 'en_US',
} as const satisfies Record<Locale, string>;

/** Each language named in itself, as a language switcher should show it. */
export const nativeNames = {
  es: 'Español',
  en: 'English',
} as const satisfies Record<Locale, string>;

export function otherLocales(current: Locale): Locale[] {
  return locales.filter((locale) => locale !== current);
}
