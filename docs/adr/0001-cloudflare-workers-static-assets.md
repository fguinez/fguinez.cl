# 0001. Host on Cloudflare Workers static assets

- Status: accepted
- Date: 2026-12-04

## Context

The site is static HTML and CSS. DNS for `fguinez.cl` is already on Cloudflare,
and every pull request should get its own preview URL.

## Decision

Deploy `dist/` as a Worker with [static assets](https://developers.cloudflare.com/workers/static-assets/)
and no Worker script, configured in `wrangler.jsonc`:

- `not_found_handling: "404-page"` serves the nearest `404.html` with a 404 status,
  so `/en/*` gets the English page.
- The apex and `www` are custom domains; `workers_dev` is off, so production has one origin.
- Pull requests upload a version with `wrangler versions upload --preview-alias pr-<n>`.
  Versions cannot be deleted, so closing a PR re-points the alias at a one-page
  notice: the old preview stops being reachable.
- Deploys run from GitHub Actions through `cloudflare/wrangler-action`, tagged with the commit SHA.

## Alternatives

- **Cloudflare Pages**: equivalent for a static site, but Cloudflare now steers new
  projects to Workers, and Workers versions give a native rollback (`wrangler rollback`).
- **GitHub Pages**: no custom response headers, so no CSP or HSTS header.

## Consequences

- No server code means nothing to patch and no per-request cost.
- The first production deploy creates the custom-domain DNS records for the apex
  and `www`; MX and TXT records are not touched.
- Previews need the Worker to exist, so they start working after the first production deploy.
