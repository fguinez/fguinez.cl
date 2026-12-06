# 0022. A colophon page with dated benchmark results

- Status: accepted
- Date: 2026-12-05

## Context

The site went through outside audits of performance, security, TLS, DNS, privacy,
HTML and accessibility. Their results, and the measures behind them, lived only in
pull requests and `docs/security.md`, where visitors never look. The owner wanted
the site to explain them and list every benchmark used. There is no blog, though
posts may come later.

## Decision

- A dedicated page, `/colofon/` and `/en/colophon/`, linked from the footer of every
  page. Not a blog post: a post is dated prose that ages, while this is a reference
  that is kept current.
- The facts are data, not markup: `src/content/colophon/<locale>.yaml`, validated by
  `colophonSchema` and read only through the content repository. A future post can
  read the same entries and quote a result with its date.
- Every benchmark has a status (`pass`, `partial`, `unmeasured`), a link that runs
  it again against the live site, and, once measured, a result and the day it was
  measured. A partial result must say why. A tool that was not run keeps its link
  and shows no result; nothing is estimated.
- Results are refreshed by hand: run the tools, edit both YAML files, update the
  dates. Most of the tools are web forms with rate limits or CAPTCHAs, and the
  automated checks that matter already run in CI and in the weekly production check
  ([ADR 0017](0017-weekly-production-check.md)).

## Alternatives

- **A blog post**: no blog exists, and building one for a single post is out of
  proportion; a post would also go stale without saying so.
- **Results fetched at build time**: would make builds depend on third-party
  services and their quotas, and fail offline.
- **Only a section in the README**: visitors of the site would never see it.

## Consequences

- The dates make stale results visible instead of hiding them; refreshing is a
  content change that re-dates the page in the sitemap.
- Changes to the measures (a header, a budget, a DNS record) should update the
  colophon in the same pull request.
