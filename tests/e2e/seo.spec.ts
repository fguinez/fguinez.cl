import { expect, test } from '@playwright/test';
import { pages } from './pages.ts';

for (const { name, path } of pages) {
  test(`${name} ships JSON-LD that parses without breaking the CSP`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('pageerror', (error) => errors.push(error.message));
    await page.addInitScript(() => {
      document.addEventListener('securitypolicyviolation', (event) => {
        console.error(`CSP violation: ${event.violatedDirective} ${event.blockedURI}`);
      });
    });

    await page.goto(path);
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();

    expect(blocks).toHaveLength(1);
    const data = JSON.parse(blocks[0] ?? '');
    const types = data['@graph'].map((node: { '@type': string }) => node['@type']);
    expect(data['@context']).toBe('https://schema.org');
    expect(types).toEqual(name.startsWith('home') ? ['WebSite', 'Person'] : ['WebSite']);
    const person = data['@graph'].find((node: { '@type': string }) => node['@type'] === 'Person');
    if (person !== undefined) expect(new URL(person.url).pathname).toBe('/');
    expect(errors.filter((error) => !error.includes('404'))).toEqual([]);
  });
}

for (const { name, path } of pages.filter((p) => !p.name.startsWith('not-found'))) {
  test(`${name} has a description of search-result length`, async ({ page }) => {
    await page.goto(path);

    const description = (await page.locator('meta[name="description"]').getAttribute('content')) ?? '';

    expect(description.length).toBeGreaterThanOrEqual(110);
    expect(description.length).toBeLessThanOrEqual(160);
  });
}

test('every Open Graph card has its own alt text', async ({ page }) => {
  const alts = new Set<string>();
  const english = pages.filter((p) => p.lang === 'en');
  for (const { path } of english) {
    await page.goto(path);
    alts.add((await page.locator('meta[property="og:image:alt"]').getAttribute('content')) ?? '');
  }

  expect(alts.size).toBe(english.length);
});

test('each home page is titled with the role line in its own language', async ({ page }) => {
  await page.goto('/');
  const es = await page.title();
  await page.goto('/en/');
  const en = await page.title();

  expect(es).not.toBe(en);
  expect(es).toMatch(/^[^·]+, .+ en [^·]+$/);
  expect(en).toMatch(/^[^·]+, .+ at [^·]+$/);
  // sitespeed.io's Coach flags titles longer than 60 characters.
  expect(es.length).toBeLessThanOrEqual(60);
  expect(en.length).toBeLessThanOrEqual(60);
});
