import { describe, expect, it } from 'vitest';
import {
  cookieOutcome,
  escapeAnnotation,
  expiresOutcome,
  observatoryOutcome,
  redirectOutcome,
  securityTxtExpires,
} from '../../scripts/production.ts';

describe('observatoryOutcome', () => {
  it.each([
    [{ grade: 'A+', tests_passed: 12, tests_quantity: 12 }, 'pass'],
    [{ grade: 'A', tests_passed: 11, tests_quantity: 12 }, 'fail'],
    [{ grade: null, error: 'site down' }, 'fail'],
    [{}, 'fail'],
  ])('scan %j is %s', (scan, status) => {
    expect(observatoryOutcome(scan).status).toBe(status);
  });
});

describe('securityTxtExpires', () => {
  it.each([
    ['Contact: mailto:a@b.c\nExpires: 2027-06-01T00:00:00.000Z\n', '2027-06-01T00:00:00.000Z'],
    ['expires:   2027-06-01T00:00:00Z  \r\n', '2027-06-01T00:00:00.000Z'],
    ['Contact: mailto:a@b.c\n', undefined],
    ['Expires: soon\n', undefined],
  ])('reads %j', (text, expected) => {
    expect(securityTxtExpires(text)?.toISOString()).toBe(expected);
  });
});

describe('expiresOutcome', () => {
  const now = new Date('2026-12-01T00:00:00Z');

  it.each([
    [new Date('2027-01-01T00:00:00Z'), 'pass'],
    [new Date('2026-12-31T00:00:00Z'), 'fail'],
    [new Date('2026-11-01T00:00:00Z'), 'fail'],
    [undefined, 'fail'],
  ])('expiry %s is %s', (expires, status) => {
    expect(expiresOutcome(expires, now, 30).status).toBe(status);
  });
});

describe('redirectOutcome', () => {
  it.each([
    [301, 'https://fguinez.cl/', 'pass'],
    [302, 'https://fguinez.cl/', 'fail'],
    [301, 'https://www.fguinez.cl/', 'fail'],
    [200, null, 'fail'],
  ])('%i to %s is %s', (status, location, expected) => {
    expect(redirectOutcome(status, location, 'https://fguinez.cl/').status).toBe(expected);
  });
});

describe('cookieOutcome', () => {
  it('passes when no response sets a cookie', () => {
    const outcome = cookieOutcome({ 'https://fguinez.cl/': [], 'https://fguinez.cl/en/': [] });

    expect(outcome).toEqual({ status: 'pass', detail: '2 responses without Set-Cookie' });
  });

  it('names the responses that set one', () => {
    const outcome = cookieOutcome({ 'https://fguinez.cl/': ['a=1'], 'https://fguinez.cl/en/': [] });

    expect(outcome).toEqual({ status: 'fail', detail: 'Set-Cookie on https://fguinez.cl/' });
  });
});

describe('escapeAnnotation', () => {
  it('escapes percent signs and line breaks', () => {
    const escaped = escapeAnnotation('100%\r\n::error::forged');

    expect(escaped).toBe('100%25%0D%0A::error::forged');
  });
});
