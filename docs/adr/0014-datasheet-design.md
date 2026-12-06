# 0014. Datasheet design: pinout navigation, B612, committed Open Graph cards

- Status: accepted
- Date: 2026-12-04

## Context

The site needs a visual identity taken from something specific to its owner,
who lists microcontrollers, Arduino, Raspberry, RISC-V and Vivado in his CV.
Navigation must stay a real list of links that works without JavaScript, and
every page needs an Open Graph image while the build runs without a browser.

## Decision

- The site reads as a component datasheet. Every page has the same header nav,
  each link drawn as a short trace. The home page adds the pinout of a dual
  in-line package: an `<ol>` of links (pages, CV, contact channels) on a CSS grid,
  numbered down the left side and up the right like a real chip, read and tabbed
  down the left side and then down the right (`src/lib/pinout.ts`). An odd count
  gets a "not connected" pin.
- Type is **B612** and **B612 Mono** (SIL OFL 1.1, self-hosted from `@fontsource`, subset per [0019](0019-subset-unhinted-fonts.md)),
  designed for cockpit displays so that small labels never confuse 0/O or 1/l/I.
  The mono face is used only for dates and pin numbers.
- Open Graph cards (1200×630 PNG, one per page type and locale) are rendered by
  `pnpm og` with Playwright's Chromium and committed to `public/og/`.

## Alternatives

- **An inline SVG chip with `<a>` elements inside**: one drawing, but links in SVG
  are harder to reflow on mobile and to read as a list.
- **Generating cards at build time** with sharp: its SVG renderer cannot load the
  self-hosted fonts, so text would fall back to system fonts.

## Consequences

- A project page shares the projects card.
- Rerun `pnpm og` and commit the result when the profile name or a page title changes.
