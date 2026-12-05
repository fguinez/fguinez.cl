# 0014. Railway timetable design

- Status: proposed
- Date: 2026-12-04

## Context

The neutral layout was a placeholder. The site needs a visual direction that comes
from the owner's own story: school in Temuco, then the university and work in Santiago.

## Decision

- **Direction:** a printed railway timetable and its station signs. The home page
  draws the route as a line of stations built from content by `src/lib/route.ts`:
  every study, then every position that starts after the last study, so no year is
  missing. Every station is named by its institution or organization, with the city
  under it; consecutive roles at one organization share a station. The experience
  page is a real `<table>` per section with plain headers (from, to, role,
  organization, remarks). The 404 page is an unscheduled train. The CV PDF is the
  main action on the home page.
- **Type:** Barlow, self-hosted from `src/assets/fonts/` (SIL OFL, latin subset), four
  files: Barlow 400 and 600 for reading, Barlow Condensed 300 for dates and 800 for
  station names. Barlow was drawn from Californian public lettering (plates, highway
  signs, buses and trains), so it reads as transit signage without imitating a real
  operator's typeface.
- **Color:** timetable paper, printing ink, enamel-sign blue for links, the line and
  the main action, and platform-edge yellow for "you are here" only (current page,
  current station, ongoing role). Never yellow text.
- **Open Graph images:** `pnpm og` renders one PNG per page and locale into
  `public/og/` with Playwright; they are committed. A project with a cover uses its cover.

## Alternatives

- **A departure board (split-flap, LED):** the obvious train reference, but it is
  decoration that hides facts behind an effect.
- **Open Graph images rendered at build time (Satori, resvg):** new runtime
  dependencies for ten images that change only with titles.

## Consequences

- Changing a page title or the design means running `pnpm og` and committing the images.
- Fonts are hashed into `/_astro/` and cached immutably; the two above the fold are preloaded.
