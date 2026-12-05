# 0003. Biome, Lefthook and commitlint for local checks

- Status: accepted
- Date: 2026-12-04

## Context

The repo needs one lint and format toolchain, Git hooks that stay fast, and
Conventional Commits enforced before CI sees them.

## Decision

- **Biome** lints and formats TypeScript, JavaScript, JSON, CSS, YAML and Markdown,
  and the script part of `.astro` files, from one config and one binary. `pnpm lint` runs `biome ci`.
- **Lefthook** runs Biome on staged files before each commit and **commitlint**
  (`@commitlint/config-conventional`, 72-character header) on each message.
- CI runs both again: hooks are a convenience and can be skipped.

## Alternatives

- **ESLint + Prettier**: more rules and Astro template linting, but two tools,
  several plugins and slower runs. Worth revisiting if template-level lint rules are needed.
- **Husky + lint-staged**: two packages where Lefthook is one with parallel jobs.

## Consequences

- Biome does not lint the template part of `.astro` files; `astro check` covers
  types there, and axe covers the accessibility of the rendered HTML.
- The TypeScript rule `noPropertyAccessFromIndexSignature` conflicts with Biome's
  `useLiteralKeys`; the latter is off.
