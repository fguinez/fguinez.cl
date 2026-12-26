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
    const channels = await page.locator('.channels > div').evaluateAll((rows) =>
      rows.map((row) => ({
        text: row.textContent ?? '',
        href: row.querySelector('a')?.href ?? '',
      })),
    );
    const person = (await page.title()).split(' · ')[1];

    const lines = text.trimEnd().split('\r\n');
    const labels = lines.flatMap((line) => line.match(/^item\d+\.X-ABLabel:(.*)$/)?.[1] ?? []);
    const [family = '', given = '', ...rest] = (lines[2] ?? '').replace(/^N:/, '').split(';');
    const emails = channels.filter(({ href }) => href.startsWith('mailto:'));
    const profiles = channels.filter(({ href }) => !href.startsWith('mailto:'));

    expect(emails).toHaveLength(1);
    expect(labels).toHaveLength(profiles.length);
    for (const [index, label] of labels.entries()) {
      expect(label).not.toBe('');
      expect(profiles[index]?.text).toContain(label.replace(/\\(.)/g, '$1'));
    }
    expect(`${given} ${family}`).toBe(person);
    expect(rest).toEqual(['', '', '']);
    expect(lines.toSpliced(2, 1)).toEqual([
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${person}`,
      ...emails.map(({ href }) => href.replace('mailto:', 'EMAIL;TYPE=INTERNET:')),
      'URL:https://fguinez.cl/',
      ...profiles.flatMap(({ href }, index) => [
        `item${index + 1}.URL:${href}`,
        `item${index + 1}.X-ABLabel:${labels[index]}`,
      ]),
      'END:VCARD',
    ]);
  });
}

test('the vCard is served as a UTF-8 vCard download', async ({ request }) => {
  const response = await request.get(card);

  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toBe('text/vcard; charset=utf-8');
  expect(response.headers()['content-disposition']).toBe('attachment; filename="francisco-guinez.vcf"');
  expect(response.headers()['x-content-type-options']).toBe('nosniff');
});
