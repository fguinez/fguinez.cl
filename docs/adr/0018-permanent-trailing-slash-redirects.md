# 0018. Permanent trailing-slash redirects in `_redirects`

- Status: accepted
- Date: 2026-12-05

## Context

Canonical URLs end in a slash (`trailingSlash: 'always'`). Cloudflare's
`html_handling` sends `/contacto` and `/contacto/index.html` there, but with a
temporary 307 in every mode (`auto-trailing-slash`, `force-trailing-slash`,
`drop-trailing-slash`), and offers no option to change the status. Search engines
treat a 307 as "keep the old URL", so the slash-less form competes with the canonical.

## Decision

An Astro integration in `astro.config.ts` appends one `301` rule per page to
`dist/_redirects` at build: the slash-less form and the `index.html` form both go
to the slash form (`src/lib/redirects.ts`). The rules come from the pages Astro
built, so new routes and project pages get theirs without editing a list.
`_redirects` is applied before `html_handling`, so the 307 is never reached for
these paths; `html_handling` stays as the fallback for anything else.

## Alternatives

- **A hand-written list in `public/_redirects`**: drifts as soon as a page is added.
- **A splat rule** (`/* /:splat/ 301`): `_redirects` cannot say "only if the slash is
  missing", so it would also match slashed URLs.
- **A zone redirect rule**: works, but lives in the dashboard (unlike [0006](0006-www-redirect-rule.md),
  `_redirects` can express this).

## Consequences

- Two static rules per page against Cloudflare's limit of 2,000; the build fails
  before the generated rules plus those in `public/_redirects` exceed it.
- An e2e test asserts the 301 for every page, and the post-deploy smoke test checks `/en`.
  The rollback's smoke test also accepts a 307, since it may restore a version built before this.
