/**
 * Renders `public/favicon.ico` from `public/favicon.svg` with Playwright's
 * Chromium, for clients that request `/favicon.ico` and ignore `<link rel=icon>`.
 * Run `pnpm favicon` after changing the SVG, and commit the result.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from '@playwright/test';

const root = process.cwd();
const sizes = [16, 32, 48];

/** An ICO file whose images are PNGs, which every current browser reads. */
function ico(pngs: { size: number; data: Buffer }[]): Buffer {
  const header = Buffer.alloc(6 + 16 * pngs.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  let offset = header.length;
  pngs.forEach(({ size, data }, index) => {
    const entry = 6 + 16 * index;
    header.writeUInt8(size % 256, entry);
    header.writeUInt8(size % 256, entry + 1);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(data.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...pngs.map(({ data }) => data)]);
}

const svg = await readFile(join(root, 'public/favicon.svg'), 'utf8');
const browser = await chromium.launch();
const pngs = [];
for (const size of sizes) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(
    `<!doctype html><style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`,
  );
  pngs.push({ size, data: await page.screenshot({ type: 'png', omitBackground: true }) });
  await page.close();
}
await browser.close();
await writeFile(join(root, 'public/favicon.ico'), ico(pngs));
