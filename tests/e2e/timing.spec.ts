import { expect, type Page, test } from '@playwright/test';
import { uiFor } from '../../src/lib/i18n/index.ts';
import { pages } from './pages.ts';

const experience = pages.filter(({ name }) => name.startsWith('experience'));

/** The dated rows of the tables, so that these tests hold when the content changes. */
async function datedRows(page: Page) {
  const rows = await page.locator('.period-table tbody tr').evaluateAll((all) =>
    all.map((row) => {
      const text = (selector: string) => row.querySelector(selector)?.textContent?.trim() ?? '';
      return {
        undated: row.querySelector('.period .muted') !== null,
        period: text('.period'),
        names: [text('.title'), text('.place')].filter((name) => name !== ''),
      };
    }),
  );
  return rows.filter(({ undated }) => !undated);
}

for (const { name, path, lang } of experience) {
  const ui = uiFor(lang === 'en' ? 'en' : 'es').experience;
  const isCurrent = ({ period }: { period: string }) => period.endsWith(ui.present);

  test(`${name} draws every dated entry of the tables, and only those`, async ({ page }) => {
    await page.goto(path);
    const dated = await datedRows(page);

    const drawn = page.getByRole('img').locator('.diagram .label');

    expect(dated.length).toBeGreaterThan(0);
    await expect(drawn).toHaveCount(dated.length);
  });

  test(`${name} names the drawing by its count, first year and current roles`, async ({ page }) => {
    await page.goto(path);
    const dated = await datedRows(page);
    const years = dated.flatMap(({ period }) => (period.match(/\d{4}/g) ?? []).map(Number));

    const drawing = page.getByRole('img');

    await expect(drawing).toHaveAccessibleName(
      ui.timing.describe({
        count: dated.length,
        since: Math.min(...years),
        current: dated.filter(isCurrent).map(({ names }) => names.join(', ')),
      }),
    );
  });

  test(`${name} ends only the current roles in an arrow`, async ({ page }) => {
    await page.goto(path);
    const dated = await datedRows(page);
    const arrow = /M\d+ 0L\d+ 3L\d+ 6$/;

    const open = await page
      .locator('.diagram .label')
      .evaluateAll(
        (labels, source) =>
          labels
            .filter((label) =>
              [...(label.nextElementSibling?.querySelectorAll('path') ?? [])].some((path) =>
                new RegExp(source).test(path.getAttribute('d') ?? ''),
              ),
            )
            .map((label) => label.textContent?.replace(/\s+/g, ' ').trim()),
        arrow.source,
      );

    expect(open).toEqual(dated.filter(isCurrent).map(({ names }) => names.join(' ')));
  });

  for (const width of [320, 375, 1280]) {
    test(`${name} fits ${width} px without scrolling sideways`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );

      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
}
