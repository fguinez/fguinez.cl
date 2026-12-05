# 0015. TLS 1.2 minimum with ECDHE AEAD suites only

- Status: accepted
- Date: 2026-12-05

## Context

[`docs/security.md`](../security.md) sets the rule: post-quantum where it can be
deployed, otherwise the strongest option. For the Cloudflare zone that would be
TLS 1.3 only. The site exists so that recruiters and contacts can read the profile
and download the CV, often from devices and networks the owner does not control.

## Decision

Minimum TLS version is **TLS 1.2**. The TLS 1.2 cipher suites are limited to
ECDHE key exchange with an AEAD cipher: `ECDHE-{ECDSA,RSA}-AES128-GCM-SHA256`,
`ECDHE-{ECDSA,RSA}-AES256-GCM-SHA384` and `ECDHE-{ECDSA,RSA}-CHACHA20-POLY1305`.
TLS 1.3 suites stay as Cloudflare sets them, and TLS 1.3 clients keep the hybrid
post-quantum `X25519MLKEM768` key agreement.

## Alternatives

- **TLS 1.3 only**: the strongest setting, but it locks out Android 9 and older
  system browsers, iOS 12.1 and older, Safari before 12.1, IE11 and pre-Chromium
  Edge, and some corporate proxies that inspect TLS.
- **TLS 1.2 with Cloudflare's default suites**: reaches the same clients but also
  allows CBC suites, which have a long history of padding-oracle attacks.

## Consequences

- A deliberate exception to the "strongest option" rule, recorded here and next
  to the setting in `docs/security.md`.
- Every TLS 1.2 connection is forward-secret and authenticated-encrypted; none is
  post-quantum. Modern clients are unaffected and negotiate TLS 1.3.
- Revisit when TLS 1.2-only clients are rare enough to drop.
