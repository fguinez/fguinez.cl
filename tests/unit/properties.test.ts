import { fc, test } from '@fast-check/vitest';
import { describe, expect } from 'vitest';
import { byMostRecent, formatPeriod, formatYearMonth } from '../../src/lib/dates.ts';
import { splitEmphasis } from '../../src/lib/emphasis.ts';
import { locales } from '../../src/lib/i18n/locales.ts';
import { localizedPath, routes } from '../../src/lib/i18n/routes.ts';
import { linkHandle, linkText } from '../../src/lib/links.ts';

const locale = fc.constantFrom(...locales);
const year = fc.integer({ min: 1900, max: 2100 });
const yearMonth = fc.oneof(
  year.map(String),
  fc.tuple(year, fc.integer({ min: 1, max: 12 })).map(([y, m]) => `${y}-${String(m).padStart(2, '0')}`),
);
const entry = fc.record({ start: yearMonth, end: fc.option(yearMonth, { nil: undefined }) });
const slug = fc.stringMatching(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const page = fc.oneof(
  fc.constantFrom(...(Object.keys(routes) as (keyof typeof routes)[])).map((route) => ({ route })),
  slug.map((s) => ({ route: 'project' as const, slug: s })),
  fc.constant({ route: 'notFound' as const }),
);

describe('splitEmphasis properties', () => {
  test.prop([fc.string()])('rejoining the runs restores the text', (text) => {
    const runs = splitEmphasis(text);

    const rejoined = runs.map((run) => (run.emphasis ? `*${run.text}*` : run.text)).join('');
    expect(rejoined).toBe(text);
  });

  test.prop([fc.string()])('never returns empty runs or emphasis holding a star', (text) => {
    const runs = splitEmphasis(text);

    expect(runs.every((run) => run.text !== '' && !(run.emphasis && run.text.includes('*')))).toBe(true);
  });

  test.prop([fc.stringMatching(/^[^*]+$/)])('reads a starred word as one emphasis run', (word) => {
    const runs = splitEmphasis(`*${word}*`);

    expect(runs).toEqual([{ text: word, emphasis: true }]);
  });
});

describe('localizedPath properties', () => {
  test.prop([page, locale])('returns an absolute path with a trailing slash', (target, lang) => {
    const path = localizedPath(target, lang);

    expect(path).toMatch(/^\/(?:.*\/)?$/);
    expect(path).not.toContain('//');
  });

  test.prop([slug, locale])('nests a project under the projects page', (s, lang) => {
    const path = localizedPath({ route: 'project', slug: s }, lang);

    expect(path.startsWith(routes.projects[lang]) && path.endsWith(`/${s}/`)).toBe(true);
  });

  test.prop([page, locale])('prefixes English paths with /en/ and only those', (target, lang) => {
    const path = localizedPath(target, lang);

    expect(path.startsWith('/en/')).toBe(lang === 'en');
  });
});

describe('date properties', () => {
  test.prop([year, locale])('formats a bare year as itself', (y, lang) => {
    const formatted = formatYearMonth(String(y), lang);

    expect(formatted).toBe(String(y));
  });

  test.prop([yearMonth, locale])('collapses a period that starts and ends together', (ym, lang) => {
    const period = formatPeriod(ym, ym, lang, 'present');

    expect(period).toBe(formatYearMonth(ym, lang));
  });

  test.prop([entry, entry])('orders entries antisymmetrically', (a, b) => {
    const forward = Math.sign(byMostRecent(a, b));
    const backward = Math.sign(byMostRecent(b, a));

    expect(forward + backward).toBe(0);
  });

  test.prop([fc.array(entry)])('sorts ongoing entries first', (entries) => {
    const sorted = [...entries].sort(byMostRecent);

    const firstEnded = sorted.findIndex((item) => item.end !== undefined);
    expect(firstEnded === -1 || sorted.slice(firstEnded).every((item) => item.end !== undefined)).toBe(true);
  });
});

describe('link properties', () => {
  test.prop([fc.webUrl({ validSchemes: ['https'] }), fc.string({ minLength: 1 })])(
    'prefers the label when there is one',
    (url, label) => {
      const text = linkText({ url, label });

      expect(text).toBe(label);
    },
  );

  test.prop([fc.webUrl({ validSchemes: ['https'] })])(
    'restores the URL once the scheme and at most a slash go back',
    (url) => {
      const text = linkText({ url });

      expect([`https://${text}`, `https://${text}/`]).toContain(url);
    },
  );

  test.prop([fc.emailAddress()])('shows a mailto link as its bare address', (address) => {
    const text = linkText({ url: `mailto:${address}` });

    expect(text).toBe(address);
  });

  test.prop([fc.webUrl({ validSchemes: ['https'] })])(
    'names any other site by a non-empty part of its host',
    (url) => {
      const handle = linkHandle({ kind: 'website', url });

      expect(handle !== '' && new URL(url).host.endsWith(handle)).toBe(true);
    },
  );
});
