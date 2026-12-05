import { describe, expect, it } from 'vitest';
import { fillTemplate, templateParts } from '../../src/lib/template.ts';

describe('templateParts', () => {
  it.each([
    [
      'Desde {since} soy {role} en {org}.',
      [
        { text: 'Desde ' },
        { slot: 'since' },
        { text: ' soy ' },
        { slot: 'role' },
        { text: ' en ' },
        { slot: 'org' },
        { text: '.' },
      ],
    ],
    ['{role} at {org}', [{ slot: 'role' }, { text: ' at ' }, { slot: 'org' }]],
    ['No slots here', [{ text: 'No slots here' }]],
    ['', []],
  ])('splits %j', (template, expected) => {
    expect(templateParts(template)).toEqual(expected);
  });
});

describe('fillTemplate', () => {
  it('fills every slot in order', () => {
    expect(fillTemplate('{role} at {org}.', { role: 'Engineer', org: 'Acme' })).toBe('Engineer at Acme.');
  });

  it('refuses to leave a slot empty', () => {
    expect(() => fillTemplate('{role} at {org}.', { role: 'Engineer' })).toThrow(RangeError);
  });
});
