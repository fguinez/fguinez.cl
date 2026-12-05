/**
 * Fails when the built site ships more CSS or JavaScript than its budget.
 * Sizes are gzip-compressed, as served; budgets live in `budget.json`.
 */
import { readdir, readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { gzipSync } from 'node:zlib';

export interface Budget {
  /** Total gzip bytes allowed per file extension, e.g. `{ ".js": 30000 }`. */
  [extension: string]: number;
}

export interface Overrun {
  extension: string;
  size: number;
  limit: number;
}

export function totalsByExtension(files: readonly { path: string; gzipBytes: number }[]) {
  const totals: Record<string, number> = {};
  for (const { path, gzipBytes } of files) {
    const extension = extname(path);
    totals[extension] = (totals[extension] ?? 0) + gzipBytes;
  }
  return totals;
}

export function overruns(totals: Record<string, number>, budget: Budget): Overrun[] {
  return Object.entries(budget)
    .map(([extension, limit]) => ({ extension, size: totals[extension] ?? 0, limit }))
    .filter(({ size, limit }) => size > limit);
}

async function main(dist = 'dist'): Promise<void> {
  const budget = JSON.parse(await readFile('budget.json', 'utf8')) as Budget;
  const entries = await readdir(dist, { recursive: true, withFileTypes: true });
  const files = await Promise.all(
    entries
      .filter((entry) => entry.isFile() && extname(entry.name) in budget)
      .map(async (entry) => {
        const path = join(entry.parentPath, entry.name);
        return { path, gzipBytes: gzipSync(await readFile(path)).byteLength };
      }),
  );
  const totals = totalsByExtension(files);
  for (const [extension, limit] of Object.entries(budget)) {
    console.log(`${extension}: ${totals[extension] ?? 0} / ${limit} bytes gzip`);
  }
  const failed = overruns(totals, budget);
  if (failed.length > 0) {
    for (const { extension, size, limit } of failed) {
      console.error(`Over budget: ${extension} is ${size} bytes, limit ${limit}`);
    }
    process.exitCode = 1;
  }
}

if (import.meta.main) await main();
