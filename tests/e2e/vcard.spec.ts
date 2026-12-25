import { expect, test } from '@playwright/test';

const card = '/francisco-guinez.vcf';
const contactPages = [
  { path: '/contacto/', name: 'Guardar contacto (vCard)' },
  { path: '/en/contact/', name: 'Save contact (vCard)' },
];

for (const { path, name } of contactPages) {
  test(`${path} links to the vCard and it downloads`, async ({ page }) => {
    await page.goto(path);

    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('link', { name, exact: true }).click(),
    ]);

    expect(download.suggestedFilename()).toBe('francisco-guinez.vcf');
  });

  test(`the vCard holds only what ${path} shows`, async ({ page, request }) => {
    const text = (await (await request.get(card)).text()).replace(/\r\n /g, '');
    await page.goto(path);
    const channels = await page
      .locator('.channels a')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href')));
    const person = (await page.title()).split(' · ')[1];

    const lines = text.trimEnd().split('\r\n');
    const properties = lines.map((line) => line.split(/[:;]/)[0]?.replace(/^item\d+\./, ''));
    const values = (property: RegExp) =>
      lines.filter((line) => property.test(line)).map((line) => line.slice(line.indexOf(':') + 1));

    expect(new Set(properties)).toEqual(
      new Set(['BEGIN', 'VERSION', 'N', 'FN', 'EMAIL', 'URL', 'X-ABLabel', 'END']),
    );
    expect(values(/^FN/)).toEqual([person]);
    expect([...values(/^EMAIL/).map((email) => `mailto:${email}`), ...values(/^item\d+\.URL/)]).toEqual(
      channels,
    );
    expect(values(/^URL/)).toEqual(['https://fguinez.cl/']);
  });
}

test('the vCard is served as a UTF-8 vCard download', async ({ request }) => {
  const response = await request.get(card);

  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toBe('text/vcard; charset=utf-8');
  expect(response.headers()['content-disposition']).toBe('attachment; filename="francisco-guinez.vcf"');
  expect(response.headers()['x-content-type-options']).toBe('nosniff');
});
