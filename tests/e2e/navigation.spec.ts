import { expect, test } from '@playwright/test';
import { pages } from './pages.ts';

for (const { name, path, lang } of pages.filter((p) => !p.name.startsWith('not-found'))) {
  test(`${name} renders in its language with alternates`, async ({ page }) => {
    const response = await page.goto(path);

    expect(response?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('link[rel="alternate"][hreflang="es-CL"]')).toHaveCount(1);
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveCount(1);
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1);
  });
}

test('language switcher keeps the reader on the same page', async ({ page }) => {
  await page.goto('/experiencia/');

  await page.getByRole('link', { name: 'English' }).click();

  await expect(page).toHaveURL('/en/experience/');
  await page.getByRole('link', { name: 'Español' }).click();
  await expect(page).toHaveURL('/experiencia/');
});

for (const locale of ['es', 'en'] as const) {
  test(`CV link points to the ${locale} PDF`, async ({ page, request }) => {
    const pdf = `/cv/francisco-guinez-cv-${locale}.pdf`;
    await page.goto(locale === 'es' ? '/experiencia/' : '/en/experience/');

    const link = page.locator(`a[href="${pdf}"]`);

    await expect(link).toHaveAttribute('download', '');
    const response = await request.get(pdf);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/pdf');
  });
}

test('unknown paths answer 404 with a page in the right language', async ({ page }) => {
  const es = await page.goto('/no-existe/');
  expect(es?.status()).toBe(404);
  await expect(page.locator('html')).toHaveAttribute('lang', 'es-CL');

  const en = await page.goto('/en/does-not-exist/');
  expect(en?.status()).toBe(404);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
});

test('the 404 pages do not answer 200 at their own URLs', async ({ request }) => {
  for (const [path, target] of [
    ['/404', '/'],
    ['/en/404', '/en/'],
  ] as const) {
    const response = await request.get(path, { maxRedirects: 0 });

    expect(response.status()).toBe(301);
    expect(new URL(response.headers()['location'] ?? '', 'http://x').pathname).toBe(target);
  }
});

test('the conventional sitemap URL redirects permanently to the sitemap index', async ({ request }) => {
  const response = await request.get('/sitemap.xml', { maxRedirects: 0 });

  expect(response.status()).toBe(301);
  expect(new URL(response.headers()['location'] ?? '', 'http://x').pathname).toBe('/sitemap-index.xml');
});

test('slash-less and index.html URLs redirect permanently to the slash form', async ({ request }) => {
  for (const { path } of pages.filter((p) => !p.name.startsWith('not-found'))) {
    const sources = path === '/' ? ['/index.html'] : [path.slice(0, -1), `${path}index.html`];
    for (const source of sources) {
      const response = await request.get(source, { maxRedirects: 0 });

      expect(response.status(), source).toBe(301);
      expect(new URL(response.headers()['location'] ?? '', 'http://x').pathname, source).toBe(path);
    }
  }
});

test('the sitemap dates every page and declares only the hreflang namespace', async ({ request }) => {
  const xml = await (await request.get('/sitemap-0.xml')).text();

  expect(xml.match(/<lastmod>/g)?.length).toBe(xml.match(/<url>/g)?.length);
  expect(xml.match(/xmlns:\w+/g)).toEqual(['xmlns:xhtml']);
});

test('/favicon.ico exists for clients that ignore <link rel=icon>', async ({ request }) => {
  const response = await request.get('/favicon.ico');

  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('image/');
});

test('responses carry the security headers', async ({ request }) => {
  const response = await request.get('/');
  const headers = response.headers();

  expect(headers['content-security-policy']).toContain("default-src 'none'");
  expect(headers['content-security-policy']).not.toContain('unsafe-inline');
  expect(headers['strict-transport-security']).toBe('max-age=63072000; includeSubDomains; preload');
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['cross-origin-opener-policy']).toBe('same-origin');
  expect(headers['referrer-policy']).toBe('no-referrer');
});

test('favicons and Open Graph cards are cached for a day', async ({ request }) => {
  for (const path of ['/favicon.svg', '/favicon.ico', '/og/home-es.png']) {
    const response = await request.get(path);

    expect(response.status()).toBe(200);
    expect(response.headers()['cache-control']).toBe('public, max-age=86400');
  }
});

test('/.well-known/security.txt is served as UTF-8 plain text', async ({ request }) => {
  const response = await request.get('/.well-known/security.txt');

  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toBe('text/plain; charset=utf-8');
  expect(response.headers()['cache-control']).toBe('public, max-age=86400');
  expect(await response.text()).toContain('Canonical: https://fguinez.cl/.well-known/security.txt');
});

test('pages work without JavaScript errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));

  for (const { path } of pages.filter((p) => !p.name.startsWith('not-found'))) {
    await page.goto(path);
  }

  expect(errors).toEqual([]);
});

test('every page repeats the Referrer-Policy in a meta tag', async ({ page }) => {
  for (const { path } of pages) {
    await page.goto(path);

    await expect(page.locator('meta[name="referrer"]'), path).toHaveAttribute('content', 'no-referrer');
  }
});
