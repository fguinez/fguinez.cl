/**
 * Fails when AGENTS.md mentions a `pnpm <script>` that package.json does not
 * define, so the instructions agents follow cannot drift from the real commands.
 */
import { readFile } from 'node:fs/promises';

/** pnpm's own commands, which never need a package.json script. */
const BUILTINS = new Set([
  'install',
  'add',
  'remove',
  'update',
  'exec',
  'dlx',
  'run',
  'why',
  'audit',
  'outdated',
]);

/** Script names used as `pnpm <name>` or `pnpm run <name>` inside backticks or code blocks. */
export function referencedScripts(markdown: string): string[] {
  const code = [...markdown.matchAll(/```[\s\S]*?```|`[^`\n]+`/g)].map(([block]) => block);
  const names = new Set<string>();
  for (const block of code) {
    for (const [, run, name] of block.matchAll(/\bpnpm\s+(run\s+)?([a-z][\w:.-]*)/g)) {
      if (name !== undefined && (run !== undefined || !BUILTINS.has(name))) names.add(name);
    }
  }
  return [...names].sort();
}

export function missingScripts(referenced: readonly string[], scripts: Record<string, string>) {
  return referenced.filter((name) => !(name in scripts));
}

async function main(): Promise<void> {
  const files = ['AGENTS.md', 'src/content/AGENTS.md', '.github/AGENTS.md'];
  const pkg = JSON.parse(await readFile('package.json', 'utf8')) as { scripts: Record<string, string> };
  let failures = 0;
  for (const file of files) {
    const missing = missingScripts(referencedScripts(await readFile(file, 'utf8')), pkg.scripts);
    for (const name of missing) {
      console.error(`${file}: \`pnpm ${name}\` is not a script in package.json`);
      failures += 1;
    }
  }
  if (failures > 0) process.exitCode = 1;
  else console.log(`Every pnpm command in ${files.join(', ')} exists in package.json`);
}

if (import.meta.main) await main();
