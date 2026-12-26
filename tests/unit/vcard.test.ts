import { fc, test } from '@fast-check/vitest';
import { describe, expect, it } from 'vitest';
import { escapeText, foldLine, MAX_LINE_OCTETS, renderVcard } from '../../src/lib/vcard.ts';

const site = new URL('https://example.com');
const octets = (text: string) => Buffer.byteLength(text, 'utf8');
const unfold = (text: string) => text.replace(/\r\n[ \t]/g, '');
const unescapeText = (text: string) =>
  text.replace(/\\(.)/g, (_, character: string) => (character === 'n' ? '\n' : character));
const wellFormed = fc.string({ unit: 'binary' });
const printable = wellFormed.map((text) => text.replace(/\p{Cc}/gu, ''));

describe('escapeText', () => {
  it.each([
    ['a,b;c', 'a\\,b\\;c'],
    ['back\\slash', 'back\\\\slash'],
    ['one\r\ntwo\nthree\rfour', 'one\\ntwo\\nthree\\nfour'],
    ['https://x', 'https://x'],
    ['nul\u0000 tab\t', 'nul tab\t'],
  ])('escapes %j as %j', (text, expected) => {
    expect(escapeText(text)).toBe(expected);
  });

  test.prop([printable])('is undone by unescaping', (text) => {
    expect(unescapeText(escapeText(text))).toBe(text);
  });

  test.prop([wellFormed])('never leaves a line break that could start a property', (text) => {
    expect(escapeText(text)).not.toMatch(/[\r\n]/);
  });
});

describe('foldLine', () => {
  it('leaves a line of exactly 75 octets whole and folds one of 76', () => {
    expect(foldLine('a'.repeat(75))).toBe('a'.repeat(75));
    expect(foldLine('a'.repeat(76))).toBe(`${'a'.repeat(75)}\r\n a`);
  });

  it('counts octets, not characters, and keeps a character whole', () => {
    expect(foldLine(`${'a'.repeat(74)}ñ`)).toBe(`${'a'.repeat(74)}\r\n ñ`);
  });

  test.prop([printable])('keeps every line within the limit and unfolds to the original', (line) => {
    const folded = foldLine(line.repeat(20));

    expect(folded.split('\r\n').every((part) => octets(part) <= MAX_LINE_OCTETS)).toBe(true);
    expect(unfold(folded)).toBe(line.repeat(20));
  });
});

describe('renderVcard', () => {
  it('writes the name, the site and each channel, and nothing else', () => {
    const card = renderVcard({
      name: 'Ana Núñez Soto',
      familyName: 'Núñez Soto',
      site,
      links: [
        { kind: 'email', url: 'mailto:ana@example.com?subject=Hola', label: 'Correo' },
        { kind: 'github', url: 'https://github.com/ana', label: 'GitHub' },
        { kind: 'other', url: 'https://example.org/a,b;c', label: 'Blog, notes' },
      ],
    });

    expect(card.split('\r\n')).toEqual([
      'BEGIN:VCARD',
      'VERSION:3.0',
      'N:Núñez Soto;Ana;;;',
      'FN:Ana Núñez Soto',
      'EMAIL;TYPE=INTERNET:ana@example.com',
      'URL:https://example.com/',
      'item1.URL:https://github.com/ana',
      'item1.X-ABLabel:GitHub',
      'item2.URL:https://example.org/a,b;c',
      'item2.X-ABLabel:Blog\\, notes',
      'END:VCARD',
      '',
    ]);
  });

  it('percent-encodes a backslash in a URL, which readers would take for an escape', () => {
    const links = [{ kind: 'other', url: 'https://example.org/?q=a\\nb', label: 'x' }];

    expect(renderVcard({ name: 'Ana', site, links })).toContain(
      'item1.URL:https://example.org/?q=a%5Cnb\r\n',
    );
  });

  it('files the whole name as given name when the surnames are unknown', () => {
    expect(renderVcard({ name: 'Ana Núñez', site, links: [] })).toContain('\r\nN:;Ana Núñez;;;\r\n');
  });

  test.prop([wellFormed, wellFormed])('no name or label can add a property', (name, label) => {
    const card = renderVcard({
      name,
      site,
      links: [{ kind: 'github', url: 'https://github.com/ana', label }],
    });

    const properties = unfold(card)
      .split('\r\n')
      .map((line) => line.split(':')[0]);
    expect(properties).toEqual([
      'BEGIN',
      'VERSION',
      'N',
      'FN',
      'URL',
      'item1.URL',
      'item1.X-ABLabel',
      'END',
      '',
    ]);
  });
});
