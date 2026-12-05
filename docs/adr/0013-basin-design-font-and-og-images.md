# 0013. Basin design: self-hosted Signika and committed Open Graph images

- Status: accepted
- Date: 2026-12-04

## Context

The design draws the career as a river basin on a north-up map of Chile. It
needs a typeface made for maps and signage, and an Open Graph image per page,
without third-party runtime resources (CSP `font-src 'self'`) or a browser in the build.

## Decision

- Signika, a humanist sans drawn for wayfinding, ships as one variable Latin
  subset in `public/fonts/` (SIL OFL, license alongside). Its grade axis
  (`GRAD`) is set negative in the dark theme so light text on a dark ground
  keeps the same visual weight.
- `pnpm og` (`scripts/og.ts`) renders one 1200 × 630 PNG per page and locale
  into `public/og/` with Playwright, from the profile and the UI dictionaries.
  The images are committed; a project page uses its section's image and the
  404 page the home page's.

## Alternatives

- **Rendering OG images during `astro build`** (satori, sharp): adds runtime
  dependencies and a font pipeline to every build for images that rarely change.
- **System fonts only**: the map's type hierarchy (bold upright towns, light
  water labels) would vary by platform.

## Consequences

- Changing the name, headline, page titles or palette means running `pnpm og` and committing the PNGs.
- The font adds one preloaded 57 KB request per first visit.
