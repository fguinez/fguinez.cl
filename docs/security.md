# Security configuration

What protects `fguinez.cl`, where each setting lives, and whether it is applied.
The rule throughout: post-quantum where it can be deployed today, otherwise the
strongest option available, and never a weaker default for convenience.

## In the repository (applied on every deploy)

| Control                   | Value                                                                                                                                                                                                                                                                                                   | Where                                  |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| Content-Security-Policy   | `default-src 'none'`, `'self'` for scripts, styles, images, fonts; SHA-384 hashes for any inline block; no `'unsafe-inline'`; `frame-ancestors 'none'`; `base-uri 'none'`; `form-action 'none'`; Trusted Types required with no policies (`require-trusted-types-for 'script'`, `trusted-types 'none'`) | `scripts/headers.ts` → `dist/_headers` |
| Strict-Transport-Security | `max-age=63072000; includeSubDomains; preload`                                                                                                                                                                                                                                                          | same                                   |
| Other headers             | `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer` (no analytics or anything else needs one), `Permissions-Policy` denying every unused feature, `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`                         | same                                   |
| security.txt              | `/.well-known/security.txt` (RFC 9116): contact through GitHub private vulnerability reporting; renew `Expires` about a year out; the post-deploy smoke test warns 30 days before it lapses                                                                                                             | `public/.well-known/security.txt`      |
| Third-party resources     | none; fonts and assets are self-hosted, so no SRI is needed                                                                                                                                                                                                                                             | —                                      |

## Cloudflare zone (desired state)

Zone changes are made by the owner. Mark each row as applied, with the date,
once it is.

| Setting                    | Desired value                                                                                                                                                                   | Status                                                             |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Minimum TLS version        | TLS 1.2; TLS 1.2 cipher suites limited to ECDHE with AEAD is the goal, but the Free plan keeps Cloudflare's default suites (see below, [ADR 0015](adr/0015-tls-1-2-minimum.md)) | applied 2026-12-05 (TLS 1.2 minimum; cipher suites not restricted) |
| Post-quantum key agreement | Hybrid `X25519MLKEM768`, on by default for TLS 1.3 at Cloudflare's edge; verify below                                                                                           | verified 2026-12-05                                                |
| Edge certificate           | ECDSA (Universal SSL); no post-quantum certificates are accepted by browsers yet                                                                                                | to verify                                                          |
| Always Use HTTPS           | on                                                                                                                                                                              | applied 2026-12-05                                                 |
| Automatic HTTPS Rewrites   | on                                                                                                                                                                              | applied 2026-12-05                                                 |
| HSTS                       | sent by the site itself (see above); do **not** also enable it in the zone                                                                                                      | —                                                                  |
| HSTS preload               | `fguinez.cl` listed at <https://hstspreload.org>                                                                                                                                | submitted 2026-12-05; preloaded, verified 2026-12-25               |
| DNSSEC                     | on in Cloudflare, DS record added at NIC Chile; signatures are classical (ECDSA P-256), there is no post-quantum DNSSEC yet                                                     | enabled 2026-12-05; DS published, verified 2026-12-25 (below)      |
| CAA                        | `0 issue "pki.goog"`; Cloudflare adds the other CAs its Universal SSL may use (see below)                                                                                       | applied 2026-12-05                                                 |
| Network Error Logging      | off (Network → _Network Error Logging_), so no response carries `NEL` or `Report-To`                                                                                            | applied 2026-12-05                                                 |
| `www` → apex               | Single Redirect rule, see below ([ADR 0006](adr/0006-www-redirect-rule.md))                                                                                                     | applied 2026-12-05                                                 |
| Email records              | MX, SPF and DKIM as listed below; DMARC `p=quarantine` ([ADR 0020](adr/0020-dmarc-quarantine.md))                                                                               | applied 2026-12-05 (DMARC)                                         |

### TLS 1.2 cipher suites

Desired: TLS 1.2 limited to ECDHE with AEAD, set under SSL/TLS → Edge
Certificates → _Cipher suites_ → Custom:

- `ECDHE-ECDSA-AES128-GCM-SHA256`, `ECDHE-RSA-AES128-GCM-SHA256`
- `ECDHE-ECDSA-AES256-GCM-SHA384`, `ECDHE-RSA-AES256-GCM-SHA384`
- `ECDHE-ECDSA-CHACHA20-POLY1305`, `ECDHE-RSA-CHACHA20-POLY1305`

Actual: custom cipher suites need Advanced Certificate Manager, a paid add-on, so
the zone keeps Cloudflare's Free-plan default. TLS 1.2 therefore still accepts
ECDHE CBC suites (for example `ECDHE-RSA-AES128-SHA`) and static-RSA key exchange
suites (for example `AES128-GCM-SHA256` and `AES256-SHA`, which SSL Labs lists as
`TLS_RSA_WITH_AES_*`). A client that negotiates a static-RSA suite gets **no
forward secrecy**: whoever later obtains the edge's RSA certificate key could decrypt
a recorded session. Modern clients prefer ECDHE and TLS 1.3, so in practice only
old or misconfigured clients land on those suites. Removing them needs custom
cipher suites (Advanced Certificate Manager); that is an owner decision. The
owner accepted this risk; restrict the suites if the zone moves to a paid plan.
TLS 1.3 suites are left as Cloudflare sets them.

Allowing TLS 1.2 departs on purpose from the "strongest option" rule above, for
client reach: a TLS 1.3-only edge locks out Android 9 and older system browsers,
iOS 12.1 and older, Safari before 12.1, IE11 and pre-Chromium Edge, and some
corporate proxies that inspect TLS. Recruiters opening the CV from those are
exactly who the site is for. Modern clients still negotiate TLS 1.3 with hybrid
`X25519MLKEM768`.

### DNSSEC DS record

DNSSEC is enabled in Cloudflare, and the parent zone publishes this DS record,
added at NIC Chile (verified 2026-12-25: public resolvers return it and validate
the domain):

```text
fguinez.cl. 3600 IN DS 2371 13 2 A8BE0ACC3E95C68F2B6891005B90FB1CCAF8AC373EBBF765AD08FC8780114288
```

| Field       | Value                                                              |
| ----------- | ------------------------------------------------------------------ |
| Key tag     | `2371`                                                             |
| Algorithm   | `13` (ECDSA P-256 with SHA-256)                                    |
| Digest type | `2` (SHA-256)                                                      |
| Digest      | `A8BE0ACC3E95C68F2B6891005B90FB1CCAF8AC373EBBF765AD08FC8780114288` |

The weekly production check ([ADR 0017](adr/0017-weekly-production-check.md))
fails if the DS record disappears (`DS_REQUIRED` in `scripts/production.ts`).
Before turning DNSSEC off or changing nameservers, remove the DS record at NIC Chile
and keep the zone signed until its TTL expires; otherwise validating resolvers
answer `SERVFAIL`.

### CAA record

The owner added `fguinez.cl CAA 0 issue "pki.goog"`. Once a zone has any CAA
record, Cloudflare adds `issue` and `issuewild` records for every CA its Universal
SSL may use, so the published set allows `pki.goog`, `letsencrypt.org`, `ssl.com`,
`comodoca.com` and `digicert.com`, and no other CA may issue for the domain. The
weekly production check asserts that a CAA `issue` record allows `pki.goog`.

### Network Error Logging

Off since 2026-12-05. When on, Cloudflare adds `NEL` and `Report-To` headers that
make browsers send connection-failure reports to Cloudflare, a third party the
site otherwise never contacts. The weekly production check fails if either header
returns on `/`, `/en/`, a 404 or the redirects.

### `www` redirect rule

Rules → Redirect Rules → _Create rule_:

- When incoming requests match: `(http.host eq "www.fguinez.cl")`
- Then: dynamic redirect to `concat("https://fguinez.cl", http.request.uri.path)`,
  status 301, preserve query string.

### Email

Mail is received with Cloudflare Email Routing and sent with Resend. Nothing else
sends as `@fguinez.cl`.

- **Receiving:** the MX records point to Email Routing, which forwards
  `hi@fguinez.cl` to the owner's mailbox. It only forwards: forwarded mail keeps
  the original sender's `From:` and is judged against that sender's domain.
- **Sending:** replies as `hi@fguinez.cl` go out through a Gmail "Send mail as"
  alias whose outgoing server is `smtp.resend.com` (port 587, TLS). The domain is
  verified in Resend (region `sa-east-1`). Resend signs with `d=fguinez.cl` and
  uses `rsend.fguinez.cl` as the envelope sender, so both DKIM and SPF align.

| Record                | Type  | Value                                                                | Owner         |
| --------------------- | ----- | -------------------------------------------------------------------- | ------------- |
| `fguinez.cl`          | MX    | `route1`, `route2`, `route3.mx.cloudflare.net`                       | Email Routing |
| `cf2024-1._domainkey` | TXT   | DKIM key                                                             | Email Routing |
| `resend._domainkey`   | TXT   | DKIM key                                                             | Resend        |
| `send`, `rsend`       | CNAME | `send.forge.rmta.net`, `rsend-sae1.forge.rmta.net` (envelope, SPF)   | Resend        |
| `fguinez.cl`          | TXT   | `v=spf1 include:_spf.mx.cloudflare.net include:_spf.google.com ~all` | zone          |
| `_dmarc`              | TXT   | `v=DMARC1; p=quarantine`                                             | this document |

The apex SPF does not cover Resend's mail, which uses its own envelope domain.
No current path sends through Google's servers, so `include:_spf.google.com` is
not needed; removing it is an owner decision.

Any new service that sends as `@fguinez.cl` must sign with `d=fguinez.cl` (or a
subdomain) before it goes live, or receivers will quarantine its mail. To check a
sending path, send a message to an outside Gmail inbox and open _Show original_.
It must read `DMARC: PASS`. `Authentication-Results` should show
`dkim=pass header.i=@fguinez.cl` and `dmarc=pass`.

Next steps, owner decisions: `p=reject` after a quiet period, and a `rua=`
address for aggregate reports (Cloudflare's free DMARC Management provides one).
See [ADR 0020](adr/0020-dmarc-quarantine.md).

```sh
dig +short TXT _dmarc.fguinez.cl @1.1.1.1      # "v=DMARC1; p=quarantine"
dig +short TXT resend._domainkey.fguinez.cl @1.1.1.1
dig +short MX fguinez.cl @1.1.1.1
```

### Verifying from outside

```sh
# TLS 1.3 with hybrid post-quantum key agreement (OpenSSL 3.5 or newer)
openssl s_client -connect fguinez.cl:443 -tls1_3 -groups X25519MLKEM768 -brief </dev/null

# TLS 1.2 with an ECDHE AEAD suite works
openssl s_client -connect fguinez.cl:443 -tls1_2 -cipher ECDHE-ECDSA-AES128-GCM-SHA256 -brief </dev/null

# TLS 1.2 CBC and static-RSA suites are currently accepted (Free plan, see above);
# refused only once cipher suites can be restricted
openssl s_client -connect fguinez.cl:443 -tls1_2 -cipher ECDHE-RSA-AES128-SHA -brief </dev/null
openssl s_client -connect fguinez.cl:443 -tls1_2 -cipher AES128-GCM-SHA256 -brief </dev/null

# TLS 1.1 must be refused
openssl s_client -connect fguinez.cl:443 -tls1_1 </dev/null

# Headers, security.txt and redirect; no NEL or Report-To header
curl -sI https://fguinez.cl/
curl -s https://fguinez.cl/.well-known/security.txt
curl -sI https://www.fguinez.cl/some/path

# CAA allows pki.goog (and Cloudflare's other CAs)
dig +short CAA fguinez.cl @1.1.1.1

# DS record at the parent zone
dig +short DS fguinez.cl @1.1.1.1

# The `ad` flag means the resolver validated the DNSSEC signatures
dig fguinez.cl @1.1.1.1 +dnssec | grep flags

# HSTS preload status ("preloaded")
curl -s 'https://hstspreload.org/api/v2/status?domain=fguinez.cl'
```

## Subdomains and HSTS

`includeSubDomains` plus preload means **every** `*.fguinez.cl` host must serve
HTTPS, permanently. Read [subdomains.md](subdomains.md) before adding one.

## GitHub Actions credentials

- `CLOUDFLARE_API_TOKEN` is an **environment** secret, one token per environment:
  `production` (deploy and rollback; only `main` may deploy to it) and `preview`
  (PR previews and their cleanup). There is no repository-level copy.
- `CLOUDFLARE_ACCOUNT_ID` is a repository secret; it is an identifier, not a credential.
- Every job that reads the token declares its environment. Callers pass the token to
  reusable workflows by name, which GitHub requires even for an environment-only secret
  ([docs](https://docs.github.com/en/actions/how-tos/reuse-automations/reuse-workflows#using-inputs-and-secrets-in-a-reusable-workflow));
  with no repository-level copy, only the job that declares the environment gets a value.
- Limit of the split: Cloudflare cannot scope a Workers token narrower than
  Workers Scripts:Edit on the account, so the preview token could also deploy
  production. What the split buys is separate revocation, and that code from a PR
  branch (its lockfile, its setup action, its wrangler) never sees the production token.

## Git and GitHub

- Secret scanning with push protection, Dependabot alerts and security updates, and private vulnerability reporting are on.
- SSH access to GitHub should use OpenSSH 10 or newer, whose default key exchange
  is the hybrid post-quantum `mlkem768x25519-sha256`.
- Commit signing (SSH `ed25519`) is planned; once set up, the `main` ruleset will require signed commits.
