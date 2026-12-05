import { describe, expect, it } from 'vitest';
import { cardFor, cardHtml, escapeHtml, yamlString } from '../../scripts/og.ts';

describe('yamlString', () => {
  it('reads a quoted value', () => {
    const source = 'name: "Ana Pérez"\nheadline: "Engineer"\n';

    expect(yamlString(source, 'headline')).toBe('Engineer');
  });

  it('fails loudly when the key is missing', () => {
    expect(() => yamlString('name: "Ana"', 'headline')).toThrow('Missing "headline"');
  });
});

describe('escapeHtml', () => {
  it('escapes markup characters', () => {
    expect(escapeHtml('<a href="x">&</a>')).toBe('&#60;a href=&#34;x&#34;&#62;&#38;&#60;/a&#62;');
  });
});

describe('cardFor', () => {
  it.each([
    ['home', 'es', 'Ana', 'Engineer'],
    ['experience', 'es', 'Experiencia', 'Ana'],
    ['projects', 'en', 'Projects', 'Ana'],
    ['contact', 'en', 'Contact', 'Ana'],
  ] as const)('titles %s in %s as %j', (route, locale, title, subtitle) => {
    expect(cardFor(route, locale, 'Ana', 'Engineer')).toEqual({ title, subtitle });
  });
});

describe('cardHtml', () => {
  it('embeds the escaped title and the font', () => {
    const html = cardHtml({ title: 'A & B', subtitle: 'C' }, 'Zm9udA==');

    expect(html).toContain('<h1>A &#38; B</h1>');
    expect(html).toContain('base64,Zm9udA==');
  });
});
