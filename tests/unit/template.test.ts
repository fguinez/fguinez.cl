import { describe, expect, it } from 'vitest';
import { templateParts } from '../../src/lib/template.ts';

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
