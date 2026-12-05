# 0016. JSON-LD as an unhashed data block

- Status: accepted
- Date: 2026-12-05

## Context

Search engines read `Person` and `WebSite` structured data from a
`<script type="application/ld+json">` element. The CSP allows inline scripts only
by hash ([0007](0007-csp-hashes-at-build.md)) and requires Trusted Types for scripts.

## Decision

`src/lib/seo.ts` builds the JSON-LD from content facts and escapes `<`, and
`Head.astro` renders it as a parser-inserted data block. `scripts/headers.ts`
already skips `application/json` and `application/ld+json` blocks: browsers never
execute them, so `script-src` and Trusted Types do not apply and the policy keeps no
hash for them. The e2e suite parses each block and fails on any CSP violation.

## Alternatives

- **Hash the block**: adds a hash per page that changes with every content edit,
  for no protection, since the block is never run.
- **Microdata or RDFa**: spreads the facts over the markup of each view.

## Consequences

- Content edits never change the CSP.
- The escaping of `<` keeps any content value from closing the element.
