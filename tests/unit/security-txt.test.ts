import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';

const DAY = 86_400_000;

async function fields(): Promise<Map<string, string[]>> {
  const text = await readFile(new URL('../../public/.well-known/security.txt', import.meta.url), 'utf8');
  const map = new Map<string, string[]>();
  for (const line of text.split('\n')) {
    const match = /^([A-Za-z-]+):\s*(.+)$/.exec(line);
    if (!match?.[1] || !match[2]) continue;
    const name = match[1].toLowerCase();
    map.set(name, [...(map.get(name) ?? []), match[2].trim()]);
  }
  return map;
}

describe('security.txt (RFC 9116)', () => {
  it('names an HTTPS contact and its own canonical URL', async () => {
    const security = await fields();

    expect(security.get('contact')?.every((url) => url.startsWith('https://'))).toBe(true);
    expect(security.get('canonical')).toEqual(['https://fguinez.cl/.well-known/security.txt']);
  });

  it('has exactly one Expires, in the future and at most a year away', async () => {
    const expires = (await fields()).get('expires') ?? [];

    expect(expires).toHaveLength(1);
    const remaining = Date.parse(expires[0] ?? '') - Date.now();
    expect(remaining, 'security.txt has expired: set Expires about a year out').toBeGreaterThan(0);
    expect(remaining).toBeLessThanOrEqual(366 * DAY);
  });
});
