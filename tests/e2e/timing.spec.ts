import { expect, test } from '@playwright/test';
import { pages } from './pages.ts';

const experience = pages.filter(({ name }) => name.startsWith('experience'));

for (const { name, path } of experience) {
  test(`${name} draws every dated entry of the tables, and only those`, async ({ page }) => {
    await page.goto(path);
    const periods = await page.locator('.period-table .period').count();
    const undated = await page.locator('.period-table .period .muted').count();

    const drawn = page.getByRole('img').locator('.diagram .label');

    expect(undated).toBeGreaterThan(0);
    await expect(drawn).toHaveCount(periods - undated);
  });

  test(`${name} names the drawing by its count, first year and current role`, async ({ page }) => {
    await page.goto(path);

    const drawing = page.getByRole('img');

    await expect(drawing).toHaveAccessibleName(/16 .*2004.*: Software Engineer, Toku\. /);
  });

  test(`${name} ends only the current role in an arrow`, async ({ page }) => {
    await page.goto(path);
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

    expect(open).toEqual(['Software Engineer Toku']);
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
