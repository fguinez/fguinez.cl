# Contributing

This is a personal site, but it is built like a team project: `main` is always
deployable and every change arrives through a pull request.

## Workflow

1. Branch from `main` with a short-lived branch: `feat/`, `fix/`, `docs/`,
   `refactor/`, `chore/` or `ci/` followed by a few words.
2. Keep pull requests small, and keep refactors and features in separate PRs.
3. Fill in the PR template: what, why, how to verify, and screenshots for UI changes.
4. Merge with squash or rebase once every check is green; the branch is deleted after merge.

## Commits

[Conventional Commits](https://www.conventionalcommits.org/), imperative mood,
header of at most 72 characters, and a body when it explains why:

```text
feat(i18n): add English locale

Spanish stays at the root; English lives under /en/ with native slugs.
```

The squash commit uses the PR title, so the title follows the same format.
`pnpm install` installs Git hooks (Lefthook) that format staged files and lint
commit messages. CI repeats every check, so the hooks are a shortcut, not a gate.

## Before pushing

```sh
pnpm lint && pnpm check && pnpm test && pnpm build && pnpm test:e2e
```

If you change `AGENTS.md`, `pnpm check:agents` confirms every command it lists exists.

## Visual baselines

Screenshots are compared on Linux in CI ([ADR 0010](docs/adr/0010-visual-baselines-on-linux.md)).
When a change alters the UI on purpose:

```sh
gh workflow run visual-baselines.yml --ref <your-branch>
gh run download <run-id> --name visual-baselines --dir tests/e2e/__screenshots__
git add tests/e2e/__screenshots__ && git commit -m "test(visual): update baselines"
```

## Decisions

A choice a reviewer could reasonably question gets a short record in
[`docs/adr/`](docs/adr/README.md), in the same pull request: copy an existing
record, keep its headings, and add a row to the index.

## Releases

[release-please](https://github.com/googleapis/release-please) keeps a release PR
with the next version and the changelog. Merging it tags the release as a draft,
attaches the built site, its SBOM and the Sigstore bundles of its provenance and
SBOM attestations, then publishes it; once immutable releases are enabled, that
locks it. For CI to run on that PR, set a `RELEASE_PLEASE_TOKEN` secret: a
fine-grained token for this repository only, with _Contents_ and _Pull requests_
read and write.
