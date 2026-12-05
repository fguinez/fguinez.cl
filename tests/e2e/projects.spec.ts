import { expect, test } from '@playwright/test';
import { projectCount } from './pages.ts';

const sections = [
  { locale: 'es', home: '/', index: '/proyectos/', label: 'Proyectos', other: 'English' },
  { locale: 'en', home: '/en/', index: '/en/projects/', label: 'Projects', other: 'Español' },
] as const;

for (const { locale, home, index, label } of sections) {
  test.describe(`projects (${locale}, ${projectCount} in the build)`, () => {
    test.skip(projectCount > 0, 'Only for builds without projects');

    test('section and nav link do not exist', async ({ page }) => {
      await page.goto(home);
      await expect(page.getByRole('navigation').getByRole('link', { name: label })).toHaveCount(0);

      const response = await page.goto(index);
      expect(response?.status()).toBe(404);
    });
  });

  test.describe(`projects (${locale}, fixtures)`, () => {
    test.skip(projectCount === 0, 'Only for builds made with PROJECT_FIXTURES');

    test('nav link leads to every project', async ({ page }) => {
      await page.goto(home);
      await page.getByRole('navigation').getByRole('link', { name: label }).click();

      await expect(page).toHaveURL(index);
      await expect(page.locator('main li h2 a')).toHaveCount(projectCount);
    });

    test('a project page links back and keeps its slug across languages', async ({ page }) => {
      await page.goto(index);
      await page.locator('main li h2 a').first().click();
      const slug = new URL(page.url()).pathname.split('/').at(-2);

      await expect(page.locator('h1')).toHaveCount(1);
      await page.getByRole('link', { name: locale === 'es' ? 'English' : 'Español' }).click();
      expect(new URL(page.url()).pathname.split('/').at(-2)).toBe(slug);
    });
  });
}
