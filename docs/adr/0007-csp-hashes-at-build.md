# 0007. CSP headers generated at build time

- Status: accepted
- Date: 2026-12-04

## Context

The Content-Security-Policy must not use `'unsafe-inline'`, so any inline
`<script>` or `<style>` needs a hash, and headers such as `frame-ancestors`
only work as real HTTP headers, not `<meta>` tags.

## Decision

After `astro build`, `scripts/headers.ts` hashes every inline script and style in
`dist/` with SHA-384 and writes `dist/_headers`, which Workers static assets apply
to every response: CSP, HSTS (two years, `includeSubDomains`, `preload`),
`X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` (every unused
feature denied), COOP and CORP. Astro is set to emit external stylesheets, so
today the policy needs no hashes at all.

## Alternatives

- **Astro's `security.csp`**: emits a `<meta>` policy per page, which cannot carry
  `frame-ancestors` and would duplicate the header policy.
- **Nonces**: need a server per request; this site has none.

## Consequences

- One site-wide policy, regenerated on every build, tested in unit tests and checked in e2e.
- SHA-384 is the strongest hash CSP supports; there is no post-quantum option for CSP.
