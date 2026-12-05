import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import { ogImageSize } from '../../lib/seo.ts';

/** What a card shows: the hunk name, the name as context, then changed or context lines. */
export interface Card {
  hunk: string;
  name: string;
  lines: readonly { op: 'context' | 'removed' | 'added'; text: string }[];
}

// The light theme of src/styles/tokens.css; cards are images, so they cannot follow the reader's theme.
const paper = '#f3f4f0';
const ink = '#1b2220';
const inkSoft = '#4f5955';
const removed = '#a13a2c';
const added = '#1e6a57';
const removedTint = '#e8dad5';
const addedTint = '#d5e1db';

type Node = { type: string; props: Record<string, unknown> };

function el(type: string, style: Record<string, unknown>, children?: unknown): Node {
  return { type, props: { style, children } };
}

let fonts: Promise<{ name: string; data: Buffer; weight: 300 | 400 | 700; style: 'normal' }[]> | undefined;

function loadFonts() {
  const dir = join(process.cwd(), 'src/assets/og-fonts');
  fonts ??= Promise.all([
    readFile(join(dir, 'source-serif-4-latin-300-normal.woff')).then((data) => ({
      name: 'Serif',
      data,
      weight: 300 as const,
      style: 'normal' as const,
    })),
    readFile(join(dir, 'source-serif-4-latin-700-normal.woff')).then((data) => ({
      name: 'Serif',
      data,
      weight: 700 as const,
      style: 'normal' as const,
    })),
    readFile(join(dir, 'source-code-pro-latin-400-normal.woff')).then((data) => ({
      name: 'Code',
      data,
      weight: 400 as const,
      style: 'normal' as const,
    })),
  ]);
  return fonts;
}

function line({ op, text }: Card['lines'][number]): Node {
  const sign = { context: ' ', removed: '−', added: '+' }[op];
  return el(
    'div',
    {
      display: 'flex',
      alignItems: 'baseline',
      padding: '14px 72px 14px 0',
      backgroundColor: op === 'removed' ? removedTint : op === 'added' ? addedTint : paper,
    },
    [
      el(
        'div',
        {
          width: 150,
          paddingRight: 28,
          display: 'flex',
          justifyContent: 'flex-end',
          fontFamily: 'Code',
          fontSize: 48,
          color: op === 'added' ? added : removed,
        },
        sign,
      ),
      el(
        'div',
        {
          flex: 1,
          fontSize: op === 'context' ? 38 : 52,
          fontWeight: op === 'removed' ? 300 : 700,
          color: op === 'removed' ? removed : op === 'context' ? inkSoft : ink,
          textDecoration: op === 'removed' ? 'line-through' : 'none',
        },
        text,
      ),
    ],
  );
}

/** Renders a 1200×630 PNG in the site's own type and colors. */
export async function renderCard(card: Card): Promise<Uint8Array<ArrayBuffer>> {
  const tree = el(
    'div',
    {
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      backgroundColor: paper,
      color: ink,
      fontFamily: 'Serif',
    },
    [
      el(
        'div',
        { display: 'flex', paddingLeft: 178, fontFamily: 'Code', fontSize: 28, color: inkSoft },
        `@@ ${card.hunk} @@`,
      ),
      el(
        'div',
        {
          display: 'flex',
          paddingLeft: 178,
          paddingRight: 72,
          marginTop: 18,
          marginBottom: 18,
          fontSize: 84,
          fontWeight: 700,
          lineHeight: 1.05,
        },
        card.name,
      ),
      ...card.lines.map(line),
    ],
  );
  const svg = await satori(tree as Parameters<typeof satori>[0], {
    ...ogImageSize,
    fonts: await loadFonts(),
  });
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: ogImageSize.width } }).render().asPng();
  return new Uint8Array(png);
}
