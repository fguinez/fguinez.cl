export const locales = ['es', 'en'] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'es';

/** BCP 47 tags used for `<html lang>`, `hreflang` and Open Graph. */
export const languageTags = {
  es: 'es-CL',
  en: 'en',
} as const satisfies Record<Locale, string>;

/** Each language named in itself, as a language switcher should show it. */
export const nativeNames = {
  es: 'Español',
  en: 'English',
} as const satisfies Record<Locale, string>;

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (locales as readonly string[]).includes(value);
}

export function otherLocales(current: Locale): Locale[] {
  return locales.filter((locale) => locale !== current);
}
