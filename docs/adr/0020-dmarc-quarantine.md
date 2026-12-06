# 0020. DMARC `p=quarantine`, with outgoing mail sent through Resend

- Status: accepted
- Date: 2026-12-05

## Context

`fguinez.cl` receives mail through Cloudflare Email Routing and publishes
`hi@fguinez.cl` on the site. Replies sent as `hi@fguinez.cl` go out through a
Gmail "Send mail as" alias whose outgoing server is `smtp.resend.com`. The domain
is verified in Resend. Before this change the zone published
`v=DMARC1; p=none`, so receivers took no action on mail that forged the domain,
and internet.nl failed its "DMARC policy" test.

A receiver applies a DMARC policy only to mail that fails both aligned SPF and
aligned DKIM. If the owner's own replies were not aligned, `p=quarantine` would
send them to spam. Gmail's own servers, for example, sign with `d=gmail.com`.

## Decision

Publish `v=DMARC1; p=quarantine`. There is no `sp=`, so subdomains inherit the
policy, and no `rua=`.

This is safe because a test message sent through the alias to an outside Gmail
inbox on 2026-12-05 passed every check:

- **DKIM:** `d=fguinez.cl`, selector `resend`.
- **SPF:** passed, with the envelope sender at `rsend.fguinez.cl`. That
  subdomain aligns with `fguinez.cl` in DMARC's default (relaxed) mode.
- **DMARC:** `dmarc=pass`.

Cloudflare Email Routing only forwards. It keeps the original sender's `From:`, so
forwarded mail is judged against the sender's domain, not this one.

## Alternatives

- **Stay at `p=none`**: no protection against spoofing of a domain that sends
  CVs and replies to recruiters.
- **`p=reject` now**: the end goal, but quarantine first leaves room to find a
  sender that was missed (such as a new service or a form tool) without its mail
  being lost.
- **A staged `pct=` rollout**: not needed with a single, verified sending path.

## Consequences

- internet.nl passes "DMARC policy" (mail test 77 % → 81 %).
- Any new service that sends as `@fguinez.cl` must DKIM-sign with
  `d=fguinez.cl` (or a subdomain) before it goes live, or its mail lands in spam.
  Test it as described in [`docs/security.md`](../security.md#email).
- Sending as `hi@fguinez.cl` through Gmail's own servers, not `smtp.resend.com`,
  would fail DMARC.
- Next steps, both owner decisions: move to `p=reject` after a quiet period, and
  add a `rua=` address to receive aggregate reports. Cloudflare's free DMARC
  Management provides one.
