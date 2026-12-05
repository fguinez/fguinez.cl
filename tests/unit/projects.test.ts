import { describe, expect, it } from 'vitest';
import { liveUrl, missingTranslations, sortProjects } from '../../src/lib/projects.ts';

describe('sortProjects', () => {
  it('orders by explicit order, then newest year, then name', () => {
    const projects = [
      { name: 'Beta', year: 2022 },
      { name: 'Alpha', year: 2022 },
      { name: 'Pinned', year: 2010, order: 0 },
      { name: 'Newest', year: 2025 },
    ];

    const sorted = sortProjects(projects, (project) => project).map((project) => project.name);

    expect(sorted).toEqual(['Pinned', 'Newest', 'Alpha', 'Beta']);
  });

  it('does not mutate its input', () => {
    const projects = [
      { name: 'B', year: 2020 },
      { name: 'A', year: 2021 },
    ];
    const snapshot = structuredClone(projects);

    sortProjects(projects, (project) => project);

    expect(projects).toEqual(snapshot);
  });
});

describe('liveUrl', () => {
  it.each([
    [undefined, undefined],
    [{ url: 'https://example.com/app/' }, 'https://example.com/app/'],
    [{ subdomain: 'atlas' }, 'https://atlas.fguinez.cl/'],
  ])('resolves %j to %s', (live, expected) => {
    expect(liveUrl(live, 'fguinez.cl')).toBe(expected);
  });
});

describe('missingTranslations', () => {
  it('is empty when every locale has the same slugs', () => {
    expect(missingTranslations({ es: ['a', 'b'], en: ['b', 'a'] })).toEqual({});
  });

  it('lists, per locale, the slugs only other locales have', () => {
    const missing = missingTranslations({ es: ['a', 'c'], en: ['a', 'b'] });

    expect(missing).toEqual({ es: ['b'], en: ['c'] });
  });
});
