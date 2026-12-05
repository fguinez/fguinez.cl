/**
 * Renders the Open Graph image of every page and locale into `public/og/`.
 * Run it after changing names, page titles or the palette: `pnpm og`.
 * The images are committed, so builds and CI never need a browser for them.
 */
import { mkdir, readFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { type Locale, locales, type RouteKey, routes, uiFor } from '../src/lib/i18n/index.ts';
import { OG_IMAGE_SIZE, ogImagePath } from '../src/lib/seo.ts';

export interface OgCard {
  title: string;
  subtitle: string;
}

/** The `key: "value"` of a flat YAML file, as the profile schema writes it. */
export function yamlString(source: string, key: string): string {
  const match = new RegExp(`^${key}:\\s*"(.*)"\\s*$`, 'm').exec(source);
  if (match?.[1] === undefined) throw new Error(`Missing "${key}"`);
  return match[1];
}

export function escapeHtml(text: string): string {
  return text.replace(/[&<>"]/g, (char) => `&#${char.charCodeAt(0)};`);
}

export function cardFor(route: RouteKey, locale: Locale, name: string, headline: string): OgCard {
  if (route === 'home') return { title: name, subtitle: headline };
  const ui = uiFor(locale);
  const titles: Record<Exclude<RouteKey, 'home'>, string> = {
    experience: ui.experience.title,
    projects: ui.projects.title,
    contact: ui.contact.title,
  };
  return { title: titles[route], subtitle: name };
}

export function cardHtml(card: OgCard, fontBase64: string): string {
  return `<!doctype html><html><head><style>
@font-face { font-family: Signika; font-weight: 300 700; src: url(data:font/woff2;base64,${fontBase64}) format("woff2"); }
html, body { margin: 0; width: ${OG_IMAGE_SIZE.width}px; height: ${OG_IMAGE_SIZE.height}px; }
body { display: grid; grid-template-columns: 220px 1fr; background: #f4f7f6; color: #15232a; font-family: Signika, sans-serif; }
.river { position: relative; }
.river::before { content: ""; position: absolute; inset: 0 auto 0 104px; width: 14px; background: #0b5fa5; }
.node { position: absolute; left: 97px; width: 28px; height: 28px; border-radius: 50%; background: #0b5fa5; }
.tributary { position: absolute; left: 111px; width: 109px; border-top: 4px dashed #0b5fa5; }
.town { position: absolute; left: 96px; bottom: 70px; width: 30px; height: 30px; background: #15232a; }
main { align-self: center; padding-right: 80px; }
h1 { margin: 0 0 24px; font-size: 92px; font-weight: 700; line-height: 1; }
p { margin: 0; font-size: 36px; font-weight: 300; color: #485a62; }
footer { position: absolute; right: 80px; bottom: 56px; font-size: 30px; font-weight: 700; color: #0b5fa5; }
</style></head><body>
<div class="river"><span class="node" style="top:150px"></span><span class="tributary" style="top:300px"></span><span class="node" style="top:286px;background:#f4f7f6;border:5px solid #0b5fa5;left:92px"></span><span class="town"></span></div>
<main><h1>${escapeHtml(card.title)}</h1><p>${escapeHtml(card.subtitle)}</p></main>
<footer>fguinez.cl</footer>
</body></html>`;
}

async function main(): Promise<void> {
  const font = (await readFile('public/fonts/signika-latin.woff2')).toString('base64');
  await mkdir('public/og', { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: OG_IMAGE_SIZE });
  for (const locale of locales) {
    const profile = await readFile(`src/content/profile/${locale}.yaml`, 'utf8');
    const [name, headline] = [yamlString(profile, 'name'), yamlString(profile, 'headline')];
    for (const route of Object.keys(routes) as RouteKey[]) {
      await page.setContent(cardHtml(cardFor(route, locale, name, headline), font));
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: `public${ogImagePath({ route }, locale)}` });
    }
  }
  await browser.close();
}

if (import.meta.main) await main();
