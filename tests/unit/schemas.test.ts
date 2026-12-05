import { z } from 'astro/zod';
import { describe, expect, it } from 'vitest';
import {
  educationSchema,
  experienceSchema,
  linkSchema,
  profileSchema,
  projectSchema,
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

describe('skillsSchema', () => {
  it('rejects groups without items', () => {
    expect(skillsSchema.safeParse({ groups: [{ name: 'Languages', items: [] }] }).success).toBe(false);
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
