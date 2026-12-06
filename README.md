# fguinez.cl

[![CI](https://github.com/fguinez/fguinez.cl/actions/workflows/ci.yml/badge.svg)](https://github.com/fguinez/fguinez.cl/actions/workflows/ci.yml)
[![Deploy](https://img.shields.io/github/deployments/fguinez/fguinez.cl/production?label=deploy)](https://github.com/fguinez/fguinez.cl/actions/workflows/ci.yml?query=branch%3Amain)
[![Release](https://img.shields.io/github/v/release/fguinez/fguinez.cl)](CHANGELOG.md)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/fguinez/fguinez.cl/badge)](https://scorecard.dev/viewer/?uri=github.com/fguinez/fguinez.cl)
[![OpenSSF Best Practices](https://www.bestpractices.dev/projects/17520/badge)](https://www.bestpractices.dev/projects/17520)

Source of [fguinez.cl](https://fguinez.cl), the personal site of Francisco Guíñez:
profile, experience, contact and, later, projects. Spanish at `/`, English at `/en/`.

It is a static [Astro](https://astro.build) site with hand-written CSS, served by
Cloudflare Workers static assets, and deployed from GitHub Actions after every
check below passes.

## Architecture

```mermaid
flowchart LR
  subgraph repo[Repository]
    content["src/content/<br/>Zod schemas + Markdown/YAML"]
    lib["src/lib/<br/>pure TS: i18n, dates, SEO"]
    ui["src/components/ + src/layouts/"]
    pages["src/pages/<br/>routing only"]
    content --> lib --> ui --> pages
  end
  pages -->|astro build| dist["dist/<br/>HTML, CSS, _headers"]
  dist -->|PR| preview["pr-N preview alias<br/>(workers.dev)"]
  dist -->|main| prod["fguinez.cl<br/>Workers static assets"]
  prod --> smoke{smoke test}
  smoke -->|fails| rollback[previous version]
```

Layers depend one way, left to right ([ADR 0004](docs/adr/0004-layers-and-content-repository.md)).
Pages read content only through `src/content/repository.ts`. Every non-obvious
choice has a short record in [`docs/adr/`](docs/adr/README.md).
The [colophon](https://fguinez.cl/en/colophon/) lists the site's security, privacy,
performance and quality measures and dated benchmark results; refresh them in
`src/content/colophon/` ([ADR 0022](docs/adr/0022-colophon-page.md)).

## Run it

Requires Node 26 (see `.nvmrc`) and pnpm (version pinned in `package.json`).

```sh
pnpm install
pnpm dev          # http://localhost:4321
pnpm build        # static site in dist/, plus dist/_headers
pnpm preview      # serves dist/ with wrangler, like production
```

## Test it

| Command              | What it checks                                                                              |
| -------------------- | ------------------------------------------------------------------------------------------- |
| `pnpm lint`          | Biome lint and format                                                                       |
| `pnpm check`         | `astro check`: types in `.astro` and `.ts` files                                            |
| `pnpm test:coverage` | Vitest unit tests for `src/lib/` with coverage                                              |
| `pnpm test:e2e`      | Playwright: both locales, language switch, CV link, 404s, headers, projects, axe            |
| `pnpm check:html`    | html-validate (recommended + a11y presets) on every page in `dist/`                         |
| `pnpm check:links`   | Every link in `dist/`                                                                       |
| `pnpm check:budget`  | CSS, JS and HTML size budgets in `budget.json`                                              |
| `pnpm lighthouse`    | Lighthouse CI, desktop and mobile: performance ≥ 95, a11y 100, best practices ≥ 95, SEO 100 |

`check:html`, `check:links`, `check:budget`, `test:e2e` and `lighthouse` need a build first.
`pnpm check:production` checks the live site (Observatory grade, security.txt expiry, post-quantum TLS,
redirects, no cookies); the _Production check_ workflow runs it weekly.
`test:e2e` starts its own `wrangler dev` on port 8788 (set `E2E_PORT` to change it) and fails if that port is taken.
Visual regression tests run in CI; see [CONTRIBUTING.md](CONTRIBUTING.md#visual-baselines).

## Add a project

Create one Markdown file per locale with the same file name:
`src/content/projects/es/<slug>.md` and `src/content/projects/en/<slug>.md`.
The fields are defined in [`src/content/schemas.ts`](src/content/schemas.ts) and
explained in [`src/content/AGENTS.md`](src/content/AGENTS.md). The projects page
and its nav link appear as soon as the first project exists.
For a project on its own subdomain, see [docs/subdomains.md](docs/subdomains.md).

## Add a locale

1. Add it to `locales`, `languageTags`, `ogLocales` and `nativeNames` in `src/lib/i18n/locales.ts`
   and to `i18n` in `astro.config.ts` (the sitemap takes its alternates from `routes.ts`).
2. Add a dictionary in `src/lib/i18n/ui/` and register it in `src/lib/i18n/index.ts`.
3. Add its paths to `src/lib/i18n/routes.ts` and its pages under `src/pages/<locale>/`.
4. Add its content files and a `404.astro` (plus its line in `public/_redirects`), then extend `tests/e2e/pages.ts`.

## Deploy

Pull requests get a preview at `pr-<number>-fguinez-cl.<account>.workers.dev`,
linked from a comment on the PR. Merges to `main` deploy to production, run a
smoke test and roll back automatically if it fails. The _Rollback_ workflow can
also be run by hand from the Actions tab.

Deploys need the account ID as a repository secret and one API token per GitHub
environment. Without them, PR previews are skipped with a notice, while the
production deploy and rollback fail:

```sh
gh secret set CLOUDFLARE_ACCOUNT_ID
gh secret set CLOUDFLARE_API_TOKEN --env production   # deploy and rollback
gh secret set CLOUDFLARE_API_TOKEN --env preview      # PR previews and their cleanup
```

Create each token from the "Edit Cloudflare Workers" template, scoped to this account
and zone, and keep no repository-level `CLOUDFLARE_API_TOKEN` (see
[docs/security.md](docs/security.md#github-actions-credentials)).

Zone settings that live outside this repository (TLS, DNSSEC, the `www` redirect)
are listed in [docs/security.md](docs/security.md).

## License

The source code is under the [MIT License](LICENSE).

The content is not: everything in `src/content/`, the CVs in `public/cv/`, the
site copy and the images are © Francisco Guíñez, all rights reserved. See
[LICENSE-CONTENT](LICENSE-CONTENT).
