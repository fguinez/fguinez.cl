import { linkHandle } from './links.ts';

/** RFC 2426 folds at 75 characters and RFC 6350 at 75 octets; octets satisfy both. */
export const MAX_LINE_OCTETS = 75;

const octets = (text: string) => new TextEncoder().encode(text).length;

/** Escapes a text value: backslash, comma, semicolon and line breaks. Other control characters are dropped. */
export function escapeText(text: string): string {
  return text
    .replace(/[\\,;]/g, '\\$&')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/(?!\t)\p{Cc}/gu, '');
}

/** A URI as RFC 2426 writes it, unescaped; a backslash is not a URI character and readers would unescape it. */
const uri = (url: string) => new URL(url).href.replaceAll('\\', '%5C');

/** Folds a content line so that no physical line exceeds 75 octets, never inside a character. */
export function foldLine(line: string): string {
  const lines: string[] = [];
  let current = '';
  let size = 0;
  for (const character of line) {
    const width = octets(character);
    if (size + width > MAX_LINE_OCTETS) {
      lines.push(current);
      current = ' ';
      size = 1;
    }
    current += character;
    size += width;
  }
  return [...lines, current].join('\r\n');
}

export interface ContactCard {
  /** The full name, as the site shows it. */
  name: string;
  /** The surnames that end `name`; without them the whole name counts as given name. */
  familyName?: string | undefined;
  site: URL;
  /** The channels of the contact page, in its order. */
  links: readonly { kind: string; url: string; label: string }[];
}

/**
 * A vCard 3.0 file (docs/adr/0025) with the name, the site and the contact
 * channels, and nothing else. Profile links carry their name in Apple's
 * `X-ABLabel`; readers that do not know it still get the URL.
 */
export function renderVcard({ name, familyName = '', site, links }: ContactCard): string {
  const givenName = familyName === '' ? name : name.slice(0, -familyName.length).trim();
  const emails = links.filter(({ kind }) => kind === 'email');
  const profiles = links.filter(({ kind }) => kind !== 'email');
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${escapeText(familyName)};${escapeText(givenName)};;;`,
    `FN:${escapeText(name)}`,
    ...emails.map((link) => `EMAIL;TYPE=INTERNET:${escapeText(linkHandle(link))}`),
    `URL:${site.href}`,
    ...profiles.flatMap(({ url, label }, index) => [
      `item${index + 1}.URL:${uri(url)}`,
      `item${index + 1}.X-ABLabel:${escapeText(label)}`,
    ]),
    'END:VCARD',
  ];
  return lines.map((line) => `${foldLine(line)}\r\n`).join('');
}
