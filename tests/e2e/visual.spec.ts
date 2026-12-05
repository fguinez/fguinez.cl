import { expect, test } from '@playwright/test';
import { pages, projectCount } from './pages.ts';

test.skip(projectCount > 0, 'Baselines are recorded for the build that ships');

for (const { name, path } of pages) {
  test(`${name} looks unchanged`, async ({ page }) => {
    await page.goto(path);

    await expect(page).toHaveScreenshot(`${name}.png`, { fullPage: true });
  });
}
