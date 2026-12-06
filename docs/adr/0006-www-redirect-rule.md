# 0006. `www` → apex with a zone redirect rule

- Status: accepted
- Date: 2026-12-04

## Context

`www.fguinez.cl` must answer with a 301 to `https://fguinez.cl` on the same path.
Static assets can only redirect by path (`_redirects`), not by host.

## Decision

`www.fguinez.cl` is a custom domain of the Worker (so it is proxied and has a
certificate), and a Cloudflare **Single Redirect rule** on the zone sends every
`www` request to the apex with a 301, keeping path and query string. Redirect
rules run before Workers, so the Worker never serves `www`. The rule is described
in [`docs/security.md`](../security.md); the post-deploy smoke test warns if it drifts.

## Alternatives

- **A Worker script** that checks the host: keeps the rule in Git, but every request
  would run code, and `_headers` would no longer apply to responses the script builds.
- **A DNS-only `www` record**: cannot redirect at all.

## Consequences

- One piece of configuration lives in the Cloudflare dashboard instead of the repo;
  its exact expression is documented, checked after each deploy and asserted weekly
  ([ADR 0017](0017-weekly-production-check.md)).
