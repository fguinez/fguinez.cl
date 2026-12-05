# 0015. TLS 1.2 minimum (AEAD-only suites deferred)

- Status: accepted
- Date: 2026-12-05

## Context

[`docs/security.md`](../security.md) sets the rule: post-quantum where it can be
deployed, otherwise the strongest option. For the Cloudflare zone that would be
TLS 1.3 only. The site exists so that recruiters and contacts can read the profile
and download the CV, often from devices and networks the owner does not control.

## Decision

Minimum TLS version is **TLS 1.2**. The desired TLS 1.2 cipher suites are ECDHE
key exchange with an AEAD cipher only: `ECDHE-{ECDSA,RSA}-AES128-GCM-SHA256`,
`ECDHE-{ECDSA,RSA}-AES256-GCM-SHA384` and `ECDHE-{ECDSA,RSA}-CHACHA20-POLY1305`.
TLS 1.3 suites stay as Cloudflare sets them, and TLS 1.3 clients keep the hybrid
post-quantum `X25519MLKEM768` key agreement.

Restricting cipher suites needs Cloudflare's paid Advanced Certificate Manager,
so on the Free plan the zone keeps Cloudflare's default suites: TLS 1.2 still
accepts ECDHE CBC suites such as `ECDHE-RSA-AES128-SHA` and static-RSA suites
such as `AES128-GCM-SHA256` (`TLS_RSA_WITH_AES_*`). A connection that negotiates
a static-RSA suite has no forward secrecy. The owner accepted this risk; removing
those suites needs custom cipher suites (Advanced Certificate Manager), an owner
decision.

## Alternatives

- **TLS 1.3 only**: the strongest setting, but it locks out Android 9 and older
  system browsers, iOS 12.1 and older, Safari before 12.1, IE11 and pre-Chromium
  Edge, and some corporate proxies that inspect TLS.
- **Paying for Advanced Certificate Manager** to restrict the suites now: removes
  CBC suites, which have a long history of padding-oracle attacks, and static-RSA
  suites, which lack forward secrecy, at a recurring
  cost not justified for a personal static site today.

## Consequences

- A deliberate exception to the "strongest option" rule, recorded here and next
  to the setting in `docs/security.md`.
- Desired state: TLS 1.2 with ECDHE AEAD suites only. Actual state: TLS 1.2 with
  Cloudflare's Free-plan default suites, CBC and static RSA included. TLS 1.2
  connections are forward-secret only when they negotiate ECDHE, which modern
  clients prefer; none is post-quantum. Modern clients negotiate TLS 1.3.
- Restrict the suites if the zone moves to a paid plan, and revisit the minimum
  when TLS 1.2-only clients are rare enough to drop.
