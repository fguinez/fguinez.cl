import { expect, type Page, test } from '@playwright/test';
import { fontRanges, uncoveredCharacters } from '../../src/lib/fonts.ts';
import { pages, projectCount } from './pages.ts';

/** Rendered text, generated `content` included: what the subset fonts must draw. */
function renderedText(page: Page): Promise<string> {
  return page.evaluate(() => {
    const generated = [...document.querySelectorAll('*')].flatMap((element) =>
      ['::before', '::after'].map((pseudo) => {
        const content = getComputedStyle(element, pseudo).content;
        return content.startsWith('"') ? content.slice(1, -1) : '';
      }),
    );
    // biome-ignore lint/performance/useDomNodeTextContent: the text as drawn, after text-transform.
    return [document.body.innerText, ...generated].join('\n');
  });
}

async function projectPaths(page: Page): Promise<string[]> {
  if (projectCount === 0) return [];
  const paths: string[] = [];
  for (const index of ['/proyectos/', '/en/projects/']) {
    await page.goto(index);
    paths.push(
      index,
      ...(await page
        .locator('main li h2 a')
        .evaluateAll((links) => links.map((a) => new URL((a as HTMLAnchorElement).href).pathname))),
    );
  }
  return paths;
}

test('every character on the site is in the font subset', async ({ page }) => {
  const failedFonts: string[] = [];
  page.on('response', (response) => {
    if (response.url().endsWith('.woff2') && !response.ok()) failedFonts.push(response.url());
  });
  const paths = [...pages.map(({ path }) => path), ...(await projectPaths(page))];

  const missing: Record<string, string[]> = {};
  for (const path of paths) {
    await page.goto(path);
    const characters = uncoveredCharacters(await renderedText(page), fontRanges);
    if (characters.length > 0) missing[path] = characters;
  }

  expect(missing, 'add these characters to fontRanges and run `pnpm fonts`').toEqual({});
  expect(failedFonts).toEqual([]);
});

test('only the LCP face is preloaded', async ({ page }) => {
  await page.goto('/');

  const preloads = await page
    .locator('link[rel="preload"][as="font"]')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href')));

  expect(preloads).toHaveLength(1);
  expect(preloads[0]).toMatch(/\/b612-400\.[\w-]+\.woff2$/);
});
