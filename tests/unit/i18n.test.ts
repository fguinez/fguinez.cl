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
    ['es', 1, '1 proyecto'],
    ['es', 7, '7 proyectos'],
    ['en', 1, '1 project'],
    ['en', 3, '3 projects'],
  ] as const)('%s counts %i correctly', (locale, count, projects) => {
    const { home } = uiFor(locale);

    expect(home.projectCount(count)).toBe(projects);
  });

  it.each(locales)('names the file size in %s', (locale) => {
    const ui = uiFor(locale);

    expect(ui.home.cvFile('98 kB')).toBe('PDF, 98 kB');
  });

  it.each(locales)('gives every Open Graph card its own alt text naming the person in %s', (locale) => {
    const alts = Object.values(uiFor(locale).og.alt).map((alt) => alt('Ada'));

    expect(alts.every((alt) => alt.includes('Ada'))).toBe(true);
    expect(new Set(alts).size).toBe(alts.length);
  });
});

describe('page description', () => {
  it.each([
    [
      'es',
      'Trayectoria de Ada: experiencia laboral, actividades extracurriculares, formación, investigación y habilidades, con su CV en PDF.',
    ],
    [
      'en',
      'Career of Ada: work experience, extracurricular activities, education, research and skills, with the CV as a PDF.',
    ],
  ] as const)('describes the experience page in %s', (locale, expected) => {
    expect(uiFor(locale).experience.describe('Ada')).toBe(expected);
  });

  it.each([
    ['es', undefined, [['Correo', 'ada@x.cl']], 'Cómo contactar a Ada: Correo (ada@x.cl).'],
    ['en', undefined, [['Email', 'ada@x.cl']], 'How to reach Ada: Email (ada@x.cl).'],
    [
      'es',
      'Rol en Org',
      [
        ['Correo', 'ada@x.cl'],
        ['GitHub', 'ada'],
        ['LinkedIn', 'ada-l'],
      ],
      'Cómo contactar a Ada, Rol en Org: Correo (ada@x.cl), GitHub (ada) y LinkedIn (ada-l).',
    ],
    [
      'en',
      'Role at Org',
      [
        ['Email', 'ada@x.cl'],
        ['GitHub', 'ada'],
      ],
      'How to reach Ada, Role at Org: Email (ada@x.cl) and GitHub (ada).',
    ],
  ] as const)('lists the contact channels in %s for %s', (locale, position, channels, expected) => {
    const list = channels.map(([label, handle]) => ({ label, handle }));

    expect(uiFor(locale).contact.describe('Ada', position, list)).toBe(expected);
  });

  it.each([
    ['es', 'Rol en Org'],
    ['en', 'Rol at Org'],
  ] as const)('names a position in %s', (locale, expected) => {
    expect(uiFor(locale).contact.position('Rol', 'Org')).toBe(expected);
  });

  it.each([
    ['es', undefined, 'Ada, Rol en Org. Programa, Universidad.'],
    ['es', 'Ciudad', 'Ada, Rol en Org (Ciudad). Programa, Universidad.'],
    ['en', undefined, 'Ada, Rol at Org. Programa, Universidad.'],
    ['en', 'City', 'Ada, Rol at Org in City. Programa, Universidad.'],
  ] as const)('reads as factual sentences in %s with location %s', (locale, location, expected) => {
    const facts = {
      name: 'Ada',
      role: 'Rol',
      organization: 'Org',
      location,
      program: 'Programa',
      institution: 'Universidad',
    };

    expect(uiFor(locale).home.describe(facts)).toBe(expected);
  });

  it.each([
    ['es', 'Ada, Rol en Org'],
    ['en', 'Ada, Rol at Org'],
  ] as const)('titles the home page with the role line in %s', (locale, expected) => {
    expect(uiFor(locale).home.title({ name: 'Ada', role: 'Rol', organization: 'Org' })).toBe(expected);
  });
});

describe('timing diagram text alternative', () => {
  it.each([
    [
      'es',
      { count: 2, since: 2004, current: ['Rol, Org'] },
      'Diagrama de tiempos con 2 entradas de esta página, desde 2004. En curso: Rol, Org. Las tablas de más abajo dan el periodo de cada una.',
    ],
    [
      'es',
      { count: 1, since: undefined, current: [] },
      'Diagrama de tiempos con 1 entrada de esta página. Las tablas de más abajo dan el periodo de cada una.',
    ],
    [
      'en',
      { count: 2, since: 2004, current: ['Role, Org'] },
      'Timing diagram of 2 entries on this page, from 2004 on. Still current: Role, Org. The tables below give the period of each one.',
    ],
    [
      'en',
      { count: 1, since: undefined, current: [] },
      'Timing diagram of 1 entry on this page. The tables below give the period of each one.',
    ],
  ] as const)('reads as sentences in %s', (locale, facts, expected) => {
    expect(uiFor(locale).experience.timing.describe(facts)).toBe(expected);
  });
});
