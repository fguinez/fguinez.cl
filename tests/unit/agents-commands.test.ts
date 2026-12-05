import { describe, expect, it } from 'vitest';
import { missingScripts, referencedScripts } from '../../scripts/agents-commands.ts';

describe('referencedScripts', () => {
  it('collects scripts from inline code and code blocks', () => {
    const markdown = ['Run `pnpm test` first.', '```sh', 'pnpm lint', 'pnpm run check:links', '```'].join(
      '\n',
    );

    expect(referencedScripts(markdown)).toEqual(['check:links', 'lint', 'test']);
  });

  it('ignores pnpm built-ins and prose outside code', () => {
    const markdown = 'Use pnpm deploy in prose. `pnpm install` and `pnpm exec astro check`.';

    expect(referencedScripts(markdown)).toEqual([]);
  });

  it('counts `pnpm run` with a built-in name as a script', () => {
    expect(referencedScripts('`pnpm run install`')).toEqual(['install']);
  });
});

describe('missingScripts', () => {
  it('returns referenced names that package.json lacks', () => {
    expect(missingScripts(['lint', 'deploy'], { lint: 'biome ci .' })).toEqual(['deploy']);
  });
});
