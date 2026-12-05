# 0014. Design: the site as a patch on paper

- Status: accepted
- Date: 2026-12-04

## Context

The neutral layout was a placeholder. The home page needs one idea that is
specific to this site, while the CV stays fast to scan and every page works
without JavaScript.

## Decision

- The home page is a diff: the name as an unchanged line, a stock profile cliché
  removed and the owner's own phrase added (`profile.tagline`, a visible
  placeholder until written). The job title is never struck out: it stays a
  fact, stated below. `<del>` and `<ins>` carry the meaning, with a hidden
  "Removed:" / "Added:" prefix for screen readers. There is no `@@` label: the
  signs and tints are enough.
- Every page shares one grid: a gutter for what a diff keeps in its margin
  (signs on the home page and the 404, dates on the CV, labels on contact; on a
  phone it stacks above its line) and a
  text column at a reading measure. Only the changed lines leave the grid.
- Type: Source Serif 4 (variable, 200–900) for all text and Source Code Pro only
  for the diff signs, the two designed by Adobe to sit together. Removed lines are
  light and struck through, added lines heavy, so the change reads without color.
- Color: paper, ink, a rule and two diff colors (brick red, blue-green) chosen to
  differ for red–green colour blindness; tints derive from them with `color-mix()`.
- Fonts are self-hosted Latin subsets under `public/fonts/` (OFL), the text face preloaded.
- Open Graph cards are rendered per page at build time (`src/pages/og/`) with
  satori and resvg, in the same type and colors.

## Alternatives

- **GitHub-style diff (monospace rows, saturated red/green)**: reads as a clone and
  fails colour-blind readers when color carries the change.
- **Hand-made static OG images**: drift from the content; projects would need one each.

## Consequences

- A new tagline is one field in `src/content/profile/<locale>.yaml`.
- `satori` and `@resvg/resvg-js` are build-time dev dependencies; resvg ships a
  native binary per platform, resolved through optional dependencies.
