/**
 * Renders the Open Graph cards in `public/og/` (1200×630 PNG, one per card and
 * locale) with Playwright's Chromium. Run `pnpm og` after changing the cards,
 * the profile name or the page titles, and commit the images.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import { type Locale, locales, uiFor } from '../src/lib/i18n/index.ts';
import type { OgCard } from '../src/lib/seo.ts';

const root = process.cwd();
const outDir = join(root, 'public/og');

/** A data URL, since a page set from a string may not load local files. */
async function font(file: string): Promise<string> {
  const bytes = await readFile(join(root, 'node_modules/@fontsource', file));
  return `data:font/woff2;base64,${bytes.toString('base64')}`;
}

const b612Bold = await font('b612/files/b612-latin-700-normal.woff2');
const b612Mono = await font('b612-mono/files/b612-mono-latin-400-normal.woff2');

function titles(locale: Locale): Record<OgCard, string> {
  const ui = uiFor(locale);
  return {
    home: ui.site.name,
    experience: ui.experience.title,
    projects: ui.projects.title,
    contact: ui.contact.title,
    colophon: ui.colophon.title,
    'not-found': ui.notFound.title,
  };
}

async function profileName(locale: Locale): Promise<string> {
  const yaml = await readFile(join(root, 'src/content/profile', `${locale}.yaml`), 'utf8');
  // One-line scalar, quoted or not; the content schema keeps the name on one line.
  const name = /^name:\s*(["']?)(.+)\1\s*$/m.exec(yaml)?.[2];
  if (name === undefined) throw new Error(`No name in profile/${locale}.yaml`);
  return name;
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
}

function card(name: string, title: string): string {
  const leads = [0, 1, 2]
    .map((row) => {
      const y = 140 + row * 110;
      return `<rect x="0" y="${y}" width="60" height="22"/><rect x="250" y="${y}" width="60" height="22"/>`;
    })
    .join('');
  return `<!doctype html><html><head><style>
    @font-face { font-family: B612; font-weight: 700; src: url(${b612Bold}); }
    @font-face { font-family: "B612 Mono"; src: url(${b612Mono}); }
    body { margin: 0; width: 1200px; height: 630px; display: flex; align-items: center; gap: 80px;
      padding: 0 90px; box-sizing: border-box; background: #f6f7f4; color: #18211d; font-family: B612; }
    .text { flex: 1; }
    h1 { margin: 0 0 28px; font-size: 76px; line-height: 1.05; font-weight: 700; }
    p { margin: 0; padding-top: 20px; border-top: 4px solid #18211d; font-size: 38px; color: #1c6b45; font-weight: 700; }
  </style></head><body>
    <div class="text"><h1>${escapeHtml(name)}</h1><p>${escapeHtml(title)}</p></div>
    <svg width="310" height="460" viewBox="0 0 310 460">
      <g fill="#737e79">${leads}</g>
      <path d="M60 40 H130 A25 25 0 0 0 180 40 H250 V420 H60 Z" fill="#1f2523"/>
      <circle cx="88" cy="72" r="10" fill="#e4e8e3"/>
      <text x="155" y="230" fill="#e4e8e3" font-family="B612 Mono" font-size="28" letter-spacing="3"
        text-anchor="middle" dominant-baseline="middle" transform="rotate(90 155 230)">fguinez.cl</text>
    </svg>
  </body></html>`;
}

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const locale of locales) {
  const name = await profileName(locale);
  for (const [key, title] of Object.entries(titles(locale))) {
    await page.setContent(card(name, title), { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await writeFile(join(outDir, `${key}-${locale}.png`), await page.screenshot({ type: 'png' }));
  }
}
await browser.close();
