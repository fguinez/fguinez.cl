import { describe, expect, it } from 'vitest';
import { institutionLabel, institutionNames } from '../../src/lib/education.ts';

describe('institutionNames', () => {
  it.each([
    ['University', ['University']],
    [
      ['School A', 'School B'],
      ['School A', 'School B'],
    ],
  ] as const)('reads %j as %j', (institution, expected) => {
    expect(institutionNames(institution)).toEqual(expected);
  });
});

describe('institutionLabel', () => {
  it.each([
    ['University', 'University'],
    [['School A', 'School B'], 'School A / School B'],
  ] as const)('names %j as %s', (institution, expected) => {
    expect(institutionLabel(institution)).toBe(expected);
  });
});
