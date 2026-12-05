# 0013. Dependabot for dependency updates

- Status: accepted
- Date: 2026-12-05
- Supersedes: the Renovate part of [0009](0009-supply-chain.md)

## Context

Renovate needs a third-party GitHub App installed on the repository. The owner
wants every part of the setup to be manageable from the `gh` CLI.

## Decision

`.github/dependabot.yml` proposes npm (pnpm) and GitHub Actions updates weekly,
after a three-day cooldown. Minor and patch updates arrive as one grouped PR per
ecosystem; majors arrive one per PR. Dependabot keeps SHA-pinned actions pinned
and updates the version comment. Security updates are on in the repository
settings. Nothing merges itself: every update PR is merged by hand once CI is green.

- `@playwright/test` gets its own PR, because the Playwright container tag in
  `ci.yml` and `visual-baselines.yml` must be bumped in that PR by hand
  (Dependabot does not update `container.image` in workflows).
- TypeScript stays below 7 ([0011](0011-typescript-6.md)) and `@types/node`
  below 27, the Node line in `.nvmrc`.

## Alternatives

- **Renovate**: more flexible grouping and automerge, but needs its GitHub App.

## Consequences

- No patch automerge; update PRs wait for a manual merge.
- Node itself (`.nvmrc`, `engines`) is updated by hand.
