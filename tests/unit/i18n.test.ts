import { describe, expect, it } from 'vitest';
import { cvPath, locales, localizedPath, otherLocales, routes, uiFor } from '../../src/lib/i18n/index.ts';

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
    ['es', 'Experiencia laboral, educación, investigación y habilidades de Ada.'],
    ['en', 'Work experience, education, research and skills of Ada.'],
  ] as const)('describes the experience page in %s', (locale, expected) => {
    expect(uiFor(locale).experience.describe('Ada')).toBe(expected);
  });

  it.each([
    ['es', ['Correo'], 'Contacto de Ada: Correo.'],
    ['es', ['Correo', 'GitHub', 'LinkedIn'], 'Contacto de Ada: Correo, GitHub y LinkedIn.'],
    ['en', ['Email', 'GitHub'], 'How to reach Ada: Email and GitHub.'],
  ] as const)('lists the contact channels in %s: %j', (locale, channels, expected) => {
    expect(uiFor(locale).contact.describe('Ada', channels)).toBe(expected);
  });

  it.each([
    ['es', 'Rol en Org. Programa, Universidad.'],
    ['en', 'Rol at Org. Programa, Universidad.'],
  ] as const)('reads as one factual sentence in %s', (locale, expected) => {
    expect(uiFor(locale).home.describe('Rol', 'Org', 'Programa', 'Universidad')).toBe(expected);
  });
});
