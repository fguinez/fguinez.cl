/**
 * Writes `dist/_headers` after `astro build`: security headers for every
 * response and a Content-Security-Policy that allows inline `<script>` and
 * `<style>` blocks only by their SHA-384 hash, so no `'unsafe-inline'` is needed.
 */
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { vcardPath } from '../src/lib/i18n/routes.ts';

const INLINE_BLOCK = /<(script|style)\b([^>]*)>([\s\S]*?)<\/\1>/gi;

export interface InlineHashes {
  scripts: string[];
  styles: string[];
}

export function sha384(source: string): string {
  return `'sha384-${createHash('sha384').update(source, 'utf8').digest('base64')}'`;
}

/** Hashes of every inline script and style block in an HTML document. */
export function inlineHashes(html: string): InlineHashes {
  const hashes: InlineHashes = { scripts: [], styles: [] };
  for (const [, tag, attributes = '', body = ''] of html.matchAll(INLINE_BLOCK)) {
    if (tag?.toLowerCase() === 'script') {
      if (/\bsrc\s*=/i.test(attributes) || /type\s*=\s*["']?application\/(ld\+)?json/i.test(attributes)) {
        continue;
      }
      hashes.scripts.push(sha384(body));
    } else {
      hashes.styles.push(sha384(body));
    }
  }
  return hashes;
}

export function mergeHashes(all: readonly InlineHashes[]): InlineHashes {
  const unique = (values: string[]) => [...new Set(values)].sort();
  return {
    scripts: unique(all.flatMap((h) => h.scripts)),
    styles: unique(all.flatMap((h) => h.styles)),
  };
}

export function buildCsp({ scripts, styles }: InlineHashes): string {
  const directives: Record<string, string[]> = {
    'default-src': ["'none'"],
    'script-src': ["'self'", ...scripts],
    'style-src': ["'self'", ...styles],
    'img-src': ["'self'", 'data:'],
    'font-src': ["'self'"],
    'connect-src': ["'self'"],
    'manifest-src': ["'self'"],
    'base-uri': ["'none'"],
    'form-action': ["'none'"],
    'frame-ancestors': ["'none'"],
    'object-src': ["'none'"],
    'require-trusted-types-for': ["'script'"],
    'trusted-types': ["'none'"],
    'upgrade-insecure-requests': [],
  };
  return Object.entries(directives)
    .map(([name, values]) => [name, ...values].join(' '))
    .join('; ');
}

const DENIED_FEATURES = [
  'accelerometer',
  'autoplay',
  'browsing-topics',
  'camera',
  'display-capture',
  'encrypted-media',
  'fullscreen',
  'geolocation',
  'gyroscope',
  'hid',
  'idle-detection',
  'magnetometer',
  'microphone',
  'midi',
  'payment',
  'picture-in-picture',
  'publickey-credentials-get',
  'screen-wake-lock',
  'serial',
  'usb',
  'xr-spatial-tracking',
];

export function renderHeaders(csp: string): string {
  const security = {
    'Content-Security-Policy': csp,
    'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
    'Permissions-Policy': DENIED_FEATURES.map((feature) => `${feature}=()`).join(', '),
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Resource-Policy': 'same-origin',
  };
  const lines = ['/*', ...Object.entries(security).map(([name, value]) => `  ${name}: ${value}`)];
  lines.push('', '/_astro/*', '  Cache-Control: public, max-age=31536000, immutable');
  // Unhashed names, so a day and no `immutable`: a re-rendered card or icon shows up within 24 h.
  for (const path of ['/favicon.svg', '/favicon.ico', '/og/*']) {
    lines.push('', path, '  Cache-Control: public, max-age=86400');
  }
  lines.push(
    '',
    '/.well-known/security.txt',
    '  Content-Type: text/plain; charset=utf-8',
    '  Cache-Control: public, max-age=86400',
    '',
    vcardPath,
    '  Content-Type: text/vcard; charset=utf-8',
    `  Content-Disposition: attachment; filename="${basename(vcardPath)}"`,
  );
  return `${lines.join('\n')}\n`;
}

async function htmlFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
    .map((entry) => join(entry.parentPath, entry.name));
}

async function main(dist = 'dist'): Promise<void> {
  const files = await htmlFiles(dist);
  const hashes = mergeHashes(
    await Promise.all(files.map(async (file) => inlineHashes(await readFile(file, 'utf8')))),
  );
  await writeFile(join(dist, '_headers'), renderHeaders(buildCsp(hashes)));
  console.log(
    `_headers written for ${files.length} pages (${hashes.scripts.length} script and ${hashes.styles.length} style hashes)`,
  );
}

if (import.meta.main) await main();
