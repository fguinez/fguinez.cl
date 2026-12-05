/**
 * Renders the Open Graph image of every page into `public/og/` with Playwright:
 * the page name as a station sign on the route line, and the owner's name from
 * `src/content/profile/<locale>.yaml`. Run `pnpm og` after changing titles or the
 * design, then commit the PNGs. Needs a Chromium: `pnpm exec playwright install chromium`.
 */
import { mkdir, readFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { type Locale, locales, uiFor } from '../src/lib/i18n/index.ts';
import { type OgImagePage, ogImagePages, ogImagePath, ogImageSize } from '../src/lib/seo.ts';

const root = new URL('../', import.meta.url);

async function fontUrl(file: string): Promise<string> {
  const bytes = await readFile(new URL(`src/assets/fonts/${file}`, root));
  return `data:font/woff2;base64,${bytes.toString('base64')}`;
}

/** The profile is flat YAML with quoted values; reading one field needs no parser. */
function profileField(yaml: string, field: string): string | undefined {
  return new RegExp(`^${field}:\\s*"([^"]+)"`, 'm').exec(yaml)?.[1];
}

function escapeHtml(text: string): string {
  return text.replace(/[&<>"]/g, (char) => `&#${char.charCodeAt(0)};`);
}

function heading(page: OgImagePage, locale: Locale, name: string): string {
  const ui = uiFor(locale);
  const titles: Record<OgImagePage, string> = {
    home: name,
    experience: ui.experience.title,
    projects: ui.projects.title,
    contact: ui.contact.title,
    notFound: ui.notFound.title,
  };
  return titles[page];
}

function html(title: string, subtitle: string, fonts: { body: string; sign: string }): string {
  return `<!doctype html><html><head><style>
    @font-face { font-family: Barlow; font-weight: 600; src: url(${fonts.body}) format("woff2"); }
    @font-face { font-family: "Barlow Condensed"; font-weight: 800; src: url(${fonts.sign}) format("woff2"); }
    html, body { margin: 0; }
    body { width: ${ogImageSize.width}px; height: ${ogImageSize.height}px; box-sizing: border-box;
      padding: 72px 80px; display: flex; flex-direction: column; justify-content: space-between;
      background: #f3f5f4; color: #14212d; font-family: Barlow; font-weight: 600; font-size: 32px; }
    h1 { margin: 0; font-family: "Barlow Condensed"; font-weight: 800; font-size: 132px; line-height: 0.95;
      color: #1b3a6b; text-wrap: balance; }
    .line { position: relative; height: 40px; }
    .line::before { content: ""; position: absolute; left: 0; right: 20px; top: 14px; height: 12px; background: #1b3a6b; }
    .line span { position: absolute; top: 0; width: 40px; height: 40px; box-sizing: border-box;
      border: 12px solid #1b3a6b; border-radius: 50%; background: #f3f5f4; }
    .line span:last-child { right: 0; background: #f2b705; }
  </style></head><body>
    <div>fguinez.cl</div>
    <div><h1>${escapeHtml(title)}</h1><p style="margin: 24px 0 0">${escapeHtml(subtitle)}</p></div>
    <div class="line"><span style="left: 0"></span><span style="left: calc(50% - 20px)"></span><span></span></div>
  </body></html>`;
}

async function main(): Promise<void> {
  const fonts = {
    body: await fontUrl('barlow-latin-600-normal.woff2'),
    sign: await fontUrl('barlow-condensed-latin-800-normal.woff2'),
  };
  await mkdir(new URL('public/og/', root), { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: ogImageSize });
  for (const locale of locales) {
    const yaml = await readFile(new URL(`src/content/profile/${locale}.yaml`, root), 'utf8');
    const name = profileField(yaml, 'name') ?? uiFor(locale).site.name;
    const headline = profileField(yaml, 'headline') ?? '';
    for (const key of ogImagePages) {
      const title = heading(key, locale, name);
      await page.setContent(html(title, key === 'home' ? headline : name, fonts));
      await page.evaluate(() => document.fonts.ready);
      const path = ogImagePath(key === 'notFound' ? { route: 'notFound' } : { route: key }, locale);
      await page.screenshot({ path: new URL(`public${path}`, root).pathname });
      console.log(`wrote public${path}`);
    }
  }
  await browser.close();
}

if (import.meta.main) await main();
