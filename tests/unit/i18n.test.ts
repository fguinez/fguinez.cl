import { describe, expect, it } from 'vitest';
import {
  cvPath,
  isLocale,
  locales,
  localizedPath,
  otherLocales,
  routes,
  uiFor,
} from '../../src/lib/i18n/index.ts';

describe('isLocale', () => {
  it.each([
    ['es', true],
    ['en', true],
    ['fr', false],
    ['', false],
    [undefined, false],
    [42, false],
  ])('isLocale(%j) is %s', (value, expected) => {
    expect(isLocale(value)).toBe(expected);
  });
});

describe('otherLocales', () => {
  it.each(locales)('excludes %s and keeps the rest', (locale) => {
    const others = otherLocales(locale);

    expect(others).not.toContain(locale);
    expect(others).toHaveLength(locales.length - 1);
  });
});

describe('localizedPath', () => {
  it.each([
    [{ route: 'home' } as const, 'es', '/'],
    [{ route: 'home' } as const, 'en', '/en/'],
    [{ route: 'experience' } as const, 'es', '/experiencia/'],
    [{ route: 'contact' } as const, 'en', '/en/contact/'],
    [{ route: 'project', slug: 'atlas' } as const, 'es', '/proyectos/atlas/'],
    [{ route: 'project', slug: 'atlas' } as const, 'en', '/en/projects/atlas/'],
    [{ route: 'notFound' } as const, 'en', '/en/'],
  ])('%j in %s is %s', (page, locale, expected) => {
    expect(localizedPath(page, locale as 'es' | 'en')).toBe(expected);
  });

  it('gives every route a distinct path per locale', () => {
    const paths = Object.values(routes).flatMap((byLocale) => Object.values(byLocale));

    expect(new Set(paths).size).toBe(paths.length);
  });

  it('prefixes every non-default locale path with its code', () => {
    for (const byLocale of Object.values(routes)) {
      expect(byLocale.en.startsWith('/en/')).toBe(true);
    }
  });
});

describe('cvPath', () => {
  it.each(locales)('links the %s PDF', (locale) => {
    expect(cvPath(locale)).toBe(`/cv/francisco-guinez-cv-${locale}.pdf`);
  });
});

describe('uiFor', () => {
  function keyPaths(value: unknown, prefix = ''): string[] {
    if (typeof value !== 'object' || value === null) return [prefix];
    return Object.entries(value).flatMap(([key, child]) => keyPaths(child, `${prefix}.${key}`));
  }

  it('gives every locale the same keys', () => {
    const [first, ...rest] = locales.map((locale) => keyPaths(uiFor(locale)).sort());

    for (const keys of rest) expect(keys).toEqual(first);
  });

  it.each(locales)('has no empty strings in %s', (locale) => {
    const values = JSON.stringify(uiFor(locale));

    expect(values).not.toContain('""');
  });
});

describe('dictionary phrases', () => {
  it.each([
    ['es', 1, 2019, '1 cargo desde 2019', '1 proyecto'],
    ['es', 7, 2019, '7 cargos desde 2019', '7 proyectos'],
    ['en', 1, 2024, '1 role since 2024', '1 project'],
    ['en', 3, 2024, '3 roles since 2024', '3 projects'],
  ] as const)('%s counts %i correctly', (locale, count, year, roles, projects) => {
    const { home } = uiFor(locale);

    expect(home.rolesSince(count, year)).toBe(roles);
    expect(home.projectCount(count)).toBe(projects);
  });

  it.each(locales)('names the file size and the person in %s', (locale) => {
    const ui = uiFor(locale);

    expect(ui.home.cvFile('98 kB')).toBe('PDF, 98 kB');
    expect(ui.og.alt('Ada')).toContain('Ada');
  });
});

describe('page description', () => {
  it.each([
    ['es', 'Rol en Org. Programa, Universidad.'],
    ['en', 'Rol at Org. Programa, Universidad.'],
  ] as const)('reads as one factual sentence in %s', (locale, expected) => {
    expect(uiFor(locale).home.describe('Rol', 'Org', 'Programa', 'Universidad')).toBe(expected);
  });
});
