# 0017. Weekly production check apart from the smoke test

- Status: accepted
- Date: 2026-12-05

## Context

Some properties of the site live outside the repository: the `www` redirect rule
([ADR 0006](0006-www-redirect-rule.md)), the HTTP → HTTPS redirect, the TLS key exchange,
and the grade an external scanner gives the headers. They can drift without a deploy, so
neither PR checks nor the post-deploy smoke test would notice.

## Decision

`scripts/production.ts` (`pnpm check:production`) asserts them against the live site: MDN
HTTP Observatory grade A+, `security.txt` `Expires` more than 30 days out (skipped while it
returns 404), TLS 1.3 with `X25519MLKEM768`, 301 redirects from HTTP and `www`, no
`Set-Cookie`, no `NEL` or `Report-To` header, a CAA record allowing `pki.goog`, and a
DNSSEC `DS` record (a warning until it was published; a failure since 2026-12-25). The DNS checks use
DNS over HTTPS at Cloudflare's resolver, because `node:dns` cannot query `DS` records. The
_Production check_ workflow runs it, together with the smoke test, every Monday and on demand.
A failure fails the run and opens nothing.

## Alternatives

- **Extend `scripts/smoke.sh`**: the smoke test decides whether a deploy rolls back, so it
  must not depend on a third-party API like the Observatory or fail on settings a deploy
  cannot change.
- **An uptime service**: one more account, and it cannot assert the TLS group or the grade.

## Consequences

- Drift shows up within a week as a failed scheduled run.
- The TLS check relies on Node's bundled OpenSSL offering ML-KEM; locally it skips where
  it does not, while in the workflow that fails the run.
