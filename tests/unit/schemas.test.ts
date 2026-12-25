import { z } from 'astro/zod';
import { describe, expect, it } from 'vitest';
import {
  colophonSchema,
  educationSchema,
  experienceSchema,
  linkSchema,
  profileSchema,
  projectSchema,
  researchSchema,
  skillsSchema,
  yearMonth,
} from '../../src/content/schemas.ts';

const project = projectSchema(() => z.string());

const validProject = {
  name: 'Atlas',
  summary: 'A summary',
  year: 2025,
  role: 'Author',
  stack: ['Astro'],
  status: 'active',
};

describe('yearMonth', () => {
  it.each(['2021', '2021-01', '2021-12'])('accepts %s', (value) => {
    expect(yearMonth.safeParse(value).success).toBe(true);
  });

  it.each(['21', '2021-13', '2021-1', '2021/03', 'March 2021'])('rejects %s', (value) => {
    expect(yearMonth.safeParse(value).success).toBe(false);
  });
});

describe('profileSchema', () => {
  it('requires name, headline and summary', () => {
    expect(profileSchema.safeParse({ name: 'A', headline: 'B' }).success).toBe(false);
    expect(profileSchema.safeParse({ name: 'A', headline: 'B', summary: 'C' }).success).toBe(true);
  });

  it('rejects unknown fields so typos surface at build time', () => {
    const result = profileSchema.safeParse({ name: 'A', headline: 'B', summary: 'C', nmae: 'x' });

    expect(result.success).toBe(false);
  });

  it.each([
    ['Núñez Soto', true],
    ['Soto', true],
    ['Ana Núñez Soto', false],
    ['úñez Soto', false],
    ['Pérez', false],
  ])('accepts a family name of %s only if it ends the name: %s', (familyName, valid) => {
    const profile = { name: 'Ana Núñez Soto', familyName, headline: 'B', summary: 'C' };

    expect(profileSchema.safeParse(profile).success).toBe(valid);
  });
});

describe.each([
  ['experienceSchema', experienceSchema, { organization: 'Org', role: 'Role' }],
  ['educationSchema', educationSchema, { institution: 'Uni', program: 'Program' }],
] as const)('%s', (_name, schema, fields) => {
  it('defaults highlights to an empty list and allows an open end', () => {
    const result = schema.parse({ ...fields, start: '2020-01' });

    expect(result.highlights).toEqual([]);
    expect(result.end).toBeUndefined();
  });

  it('rejects an end before the start', () => {
    expect(schema.safeParse({ ...fields, start: '2021', end: '2020-05' }).success).toBe(false);
  });
});

describe('experienceSchema kind', () => {
  const fields = { organization: 'Org', role: 'Role', start: '2020' };

  it.each([
    [{}, 'work'],
    [{ kind: 'work' }, 'work'],
    [{ kind: 'extracurricular' }, 'extracurricular'],
  ])('reads %j as %s', (override, kind) => {
    expect(experienceSchema.parse({ ...fields, ...override }).kind).toBe(kind);
  });

  it('rejects an unknown kind', () => {
    expect(experienceSchema.safeParse({ ...fields, kind: 'hobby' }).success).toBe(false);
  });

  it.each([
    [{}, true],
    [{ order: 2 }, true],
    [{ order: -1 }, false],
    [{ order: 1.5 }, false],
  ])('validates order %j as %s', (override, valid) => {
    expect(experienceSchema.safeParse({ ...fields, ...override }).success).toBe(valid);
  });

  it('defaults order to 0', () => {
    expect(experienceSchema.parse(fields).order).toBe(0);
  });
});

describe('researchSchema', () => {
  it.each([
    [{ title: 'Paper' }, true],
    [{ title: 'Paper', start: '2022-04', end: '2022-07' }, true],
    [{ title: 'Paper', url: 'https://example.com/paper' }, true],
    [{ title: 'Paper', end: '2022-07' }, false],
    [{ title: 'Paper', start: '2022-07', end: '2022-04' }, false],
    [{ title: 'Paper', url: 'http://example.com/paper' }, false],
    [{ title: '' }, false],
  ])('validates %j as %s', (entry, valid) => {
    expect(researchSchema.safeParse(entry).success).toBe(valid);
  });

  it('defaults highlights and order', () => {
    const result = researchSchema.parse({ title: 'Paper' });

    expect(result.highlights).toEqual([]);
    expect(result.order).toBe(0);
  });
});

describe('skillsSchema', () => {
  it('rejects groups without items', () => {
    expect(skillsSchema.safeParse({ groups: [{ name: 'Languages', items: [] }] }).success).toBe(false);
  });

  it.each([
    [{ name: 'AWS', items: ['S3'] }, true],
    [{ category: 'Programming', name: 'AWS', items: ['S3'] }, true],
    [{ category: '', name: 'AWS', items: ['S3'] }, false],
  ])('validates the group %j as %s', (group, valid) => {
    expect(skillsSchema.safeParse({ groups: [group] }).success).toBe(valid);
  });
});

describe('linkSchema', () => {
  it.each([
    [{ kind: 'github', url: 'https://github.com/example' }, true],
    [{ kind: 'email', url: 'mailto:someone@example.com' }, true],
    [{ kind: 'email', url: 'https://example.com' }, false],
    [{ kind: 'website', url: 'mailto:someone@example.com' }, false],
    [{ kind: 'website', url: 'http://example.com' }, false],
    [{ kind: 'fax', url: 'https://example.com' }, false],
  ])('validates %j as %s', (link, valid) => {
    expect(linkSchema.safeParse(link).success).toBe(valid);
  });
});

describe('projectSchema', () => {
  it('accepts a minimal project', () => {
    expect(project.safeParse(validProject).success).toBe(true);
  });

  it.each([
    [{ live: { url: 'https://example.com' } }, true],
    [{ live: { subdomain: 'atlas' } }, true],
    [{ live: { subdomain: 'Atlas!' } }, false],
    [{ live: { url: 'https://example.com', subdomain: 'atlas' } }, false],
    [{ repository: 'http://example.com' }, false],
    [{ stack: [] }, false],
    [{ status: 'done' }, false],
    [{ year: 2025.5 }, false],
    [{ cover: { src: 'cover.png', alt: 'Screenshot' } }, true],
    [{ cover: { src: 'cover.png', alt: '' } }, false],
  ])('validates the override %j as %s', (override, valid) => {
    expect(project.safeParse({ ...validProject, ...override }).success).toBe(valid);
  });
});

describe('educationSchema institution', () => {
  it.each(['Uni', ['School A', 'School B']])('accepts %j', (institution) => {
    const result = educationSchema.parse({ institution, program: 'Program', start: '2004' });

    expect(result.institution).toEqual(institution);
  });

  it.each([[[]], [['Only one']], [['School A', '']]])('rejects the list %j', (institution) => {
    expect(educationSchema.safeParse({ institution, program: 'Program', start: '2004' }).success).toBe(false);
  });

  it('rejects a url on an entry that lists several schools', () => {
    const entry = {
      institution: ['School A', 'School B'],
      program: 'Program',
      start: '2004',
      url: 'https://a.example/',
    };

    expect(educationSchema.safeParse(entry).success).toBe(false);
  });
});

describe('colophonSchema', () => {
  const measure = { area: 'security', name: 'CSP', detail: 'Hashes only' };
  const measured = {
    tool: 'Observatory',
    checks: 'Headers',
    url: 'https://example.com/',
    site: 'https://example.com/tool',
    status: 'pass',
    result: 'A+',
    measured: '2026-12-05',
  };
  const parse = (benchmark: object) =>
    colophonSchema.safeParse({ measures: [measure], benchmarks: [benchmark] });

  it('accepts a measured result with its date', () => {
    expect(parse(measured).success).toBe(true);
  });

  it('accepts an unmeasured benchmark with only its link', () => {
    const { result: _result, measured: _date, ...unmeasured } = measured;

    expect(parse({ ...unmeasured, status: 'unmeasured' }).success).toBe(true);
  });

  it.each([
    ['a result without a date', { measured: undefined }],
    ['an unmeasured status with a result', { status: 'unmeasured' }],
    ['a partial result without a note', { status: 'partial' }],
    ['a day that does not exist', { measured: '2026-13-01' }],
    ['a tool without its site', { site: undefined }],
  ])('rejects %s', (_case, change) => {
    expect(parse({ ...measured, ...change }).success).toBe(false);
  });
});
