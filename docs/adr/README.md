# Architecture decision records

One short record per choice that a reader could reasonably question. Each one
states the context, the decision, the alternatives and the consequences.
Superseded records stay, marked as such, so the history of a choice is readable.

| ADR                                                | Decision                                           |
| -------------------------------------------------- | -------------------------------------------------- |
| [0001](0001-cloudflare-workers-static-assets.md)   | Host on Cloudflare Workers static assets           |
| [0002](0002-pnpm.md)                               | pnpm as the package manager                        |
| [0003](0003-biome-lefthook-commitlint.md)          | Biome, Lefthook and commitlint for local checks    |
| [0004](0004-layers-and-content-repository.md)      | One-way layers and a content repository            |
| [0005](0005-i18n-localized-routes.md)              | Localized routes and typed UI dictionaries         |
| [0006](0006-www-redirect-rule.md)                  | `www` → apex with a zone redirect rule             |
| [0007](0007-csp-hashes-at-build.md)                | CSP headers generated at build time                |
| [0008](0008-release-please.md)                     | release-please for versions and the changelog      |
| [0009](0009-supply-chain.md)                       | Supply-chain defaults                              |
| [0010](0010-visual-baselines-on-linux.md)          | Visual baselines recorded in a pinned Linux image  |
| [0011](0011-typescript-6.md)                       | TypeScript 6 until `astro check` supports 7        |
| [0012](0012-main-ruleset.md)                       | `main` ruleset without a merge queue               |
| [0013](0013-dependabot.md)                         | Dependabot for dependency updates                  |
| [0014](0014-datasheet-design.md)                   | Datasheet design, B612 and committed OG cards      |
| [0015](0015-tls-1-2-minimum.md)                    | TLS 1.2 minimum (AEAD-only suites deferred)        |
| [0016](0016-json-ld-data-block.md)                 | JSON-LD as an unhashed data block                  |
| [0017](0017-weekly-production-check.md)            | Weekly production check apart from the smoke test  |
| [0018](0018-permanent-trailing-slash-redirects.md) | Permanent trailing-slash redirects in `_redirects` |
| [0019](0019-subset-unhinted-fonts.md)              | Self-subset, unhinted fonts and one preload        |
| [0020](0020-dmarc-quarantine.md)                   | DMARC `p=quarantine`, mail sent through Resend     |
| [0021](0021-per-page-sitemap-lastmod.md)           | Per-page sitemap `lastmod` from git                |
| [0022](0022-colophon-page.md)                      | A colophon page with dated benchmark results       |
| [0023](0023-colophon-links-new-tab.md)             | Colophon links open in a new tab                   |
| [0024](0024-career-timing-diagram.md)              | A timing diagram of the career                     |

Template: copy any record, keep the headings, and add a row above.
