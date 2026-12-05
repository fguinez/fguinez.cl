# 0010. Visual baselines recorded in a pinned Linux image

- Status: accepted
- Date: 2026-12-04

## Context

Screenshots differ between operating systems (fonts, antialiasing), so baselines
recorded on a laptop fail in CI and the other way round.

## Decision

End-to-end, accessibility and visual tests run in `mcr.microsoft.com/playwright`
at the same version as `@playwright/test`, against `wrangler dev` so headers and
404 handling match production. Baselines are recorded by the _Visual baselines_
workflow on the branch that changes the UI, downloaded and committed by the author.
Locally, visual tests run only with `VISUAL=1`.

## Alternatives

- **Recording locally in Docker**: works, but needs Docker and the same image on every machine.
- **A hosted visual-testing service**: another account and secret for a small site.

## Consequences

- A `@playwright/test` update PR must bump the image tag too ([0013](0013-dependabot.md)).
- A UI change needs one extra workflow run before its PR is green.
