# AGENTS.md

Static personal site for fguinez.cl: Astro (static output), hand-written CSS,
Spanish at `/` and English at `/en/`, deployed to Cloudflare Workers static assets.
Humans start at [README.md](README.md); decisions are in [docs/adr/](docs/adr/README.md).

## Layers

Dependencies point one way: `src/content/` → `src/lib/` → `src/components/` + `src/layouts/` → `src/pages/`.

- `src/content/schemas.ts`: Zod schemas. `src/content/repository.ts`: the only module that imports `astro:content`.
- `src/lib/`: pure, framework-free TypeScript. No Astro imports. Full unit coverage.
- `src/components/views/`: one view per page. `src/pages/`: routing only, one line of markup.
- Styles: tokens in `src/styles/tokens.css` are the single source; components use only custom properties.

## Commands

Node 26, pnpm. CI runs exactly these:

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm lint            # Biome
pnpm check:agents    # each script named in AGENTS.md files exists
pnpm check           # astro check (types)
pnpm test:coverage   # Vitest, src/lib/ coverage threshold 90 %
pnpm build           # astro build + dist/_headers + dist/_redirects
pnpm test:e2e        # Playwright e2e + axe (+ visual in CI); needs a build
pnpm check:html      # html-validate on dist/; needs a build
pnpm check:links     # needs a build
pnpm check:budget    # needs a build
pnpm lighthouse      # needs a build; CI shards it by preset and page
```

A weekly workflow runs `pnpm check:production` against the live site ([ADR 0017](docs/adr/0017-weekly-production-check.md)).
Format with `pnpm format`. Serve the build like production with `pnpm preview`.
Render the Open Graph cards in `public/og/` with `pnpm og` and commit them ([ADR 0014](docs/adr/0014-datasheet-design.md)).
Render `public/favicon.ico` from `public/favicon.svg` with `pnpm favicon` and commit it.
Cut the subset, unhinted fonts in `src/assets/fonts/` with `pnpm fonts` and commit them ([ADR 0019](docs/adr/0019-subset-unhinted-fonts.md)).

## Which tests for which change

| Change                      | Run                                                                              |
| --------------------------- | -------------------------------------------------------------------------------- |
| `src/lib/`                  | `pnpm test:coverage` (AAA tests and fast-check properties in `tests/unit/`)      |
| Schemas or content          | `pnpm check`, `pnpm build`, `pnpm test:e2e`                                      |
| Components, layouts, CSS    | `pnpm build`, `pnpm test:e2e`, then the visual baselines flow in CONTRIBUTING.md |
| Headers or `wrangler.jsonc` | `pnpm test` and `pnpm test:e2e` (they assert the headers)                        |
| Workflows                   | see [.github/AGENTS.md](.github/AGENTS.md)                                       |

## Rules

- TypeScript strict, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`; no `any`, no non-null assertions.
- Every UI string goes in both dictionaries under `src/lib/i18n/ui/`; paths come from `src/lib/i18n/routes.ts`.
- No inline `<script>` or `<style>` without need: the CSP hashes them, but external files are preferred.
- No third-party runtime resources (fonts, scripts, analytics). Self-host everything.
- Never invent personal data (names, dates, employers, numbers). Content rules: [src/content/AGENTS.md](src/content/AGENTS.md).
- A non-obvious choice gets a short ADR in `docs/adr/`; name patterns there, not in comments.
- Update this file in the same PR that makes it stale.

## Git and pull requests

- Branch from `main` (`feat/`, `fix/`, `docs/`, `refactor/`, `chore/`, `ci/`); small PRs; squash or rebase.
- Conventional Commits, imperative, header ≤ 72 characters. The PR title is the squash commit.
- No AI attribution anywhere: no `Co-Authored-By` trailers for tools, no "generated with" lines,
  no mention of AI in commits, PRs, code comments or docs.
- Never push to `main`, force-push a shared branch, or skip hooks or checks.

## Security

- Never commit secrets; Cloudflare credentials exist only as GitHub secrets: the API token
  per environment (`production`, `preview`), the account ID per repository ([docs/security.md](docs/security.md#github-actions-credentials)).
- Never change DNS records, especially MX and TXT (email). Zone settings are documented in [docs/security.md](docs/security.md) and changed only by the owner.
- Cryptography: post-quantum where deployable, otherwise the strongest available option.

## How to

- Add a project: [README.md#add-a-project](README.md#add-a-project) and [src/content/AGENTS.md](src/content/AGENTS.md).
- Add a locale: [README.md#add-a-locale](README.md#add-a-locale).
- Add a subdomain: [docs/subdomains.md](docs/subdomains.md).
- Deploy and roll back: merging to `main` deploys; the _Rollback_ workflow restores the previous version ([README.md#deploy](README.md#deploy)).
