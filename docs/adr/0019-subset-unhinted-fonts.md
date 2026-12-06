# 0019. Self-subset, unhinted fonts and one preload

- Status: accepted
- Date: 2026-12-05

## Context

Web fonts were 54 KB of a 65 KB home page. The `@fontsource` Latin files cover
more than the site's text (combining marks, all of U+2000–206F) and keep their
TrueType hinting: bytecode that matters mainly to Windows at small sizes on
low-density screens; macOS and iOS ignore it. All three files were preloaded,
so they competed with the stylesheet for early bandwidth.

## Decision

- `pnpm fonts` (`scripts/fonts.ts`) cuts B612 400 and 700 and B612 Mono 400 from
  the pinned `@fontsource` packages with HarfBuzz's subsetter (`harfbuzzjs`),
  drops hinting (`HB_SUBSET_FLAGS_NO_HINTING`), encodes WOFF2 with Google's
  encoder (`wawoff2`), and writes them with the OFL licences to
  `src/assets/fonts/`, where they are committed. Each font keeps its copyright
  and its licence URL (name IDs 0–6 and 14). It fails if a font lacks a glyph
  for a kept character.
- The kept characters are `fontRanges` in `src/lib/fonts.ts`: printable ASCII,
  Latin-1 and the typographic punctuation (dashes, curly quotes, bullet,
  ellipsis, angle quotes, euro). `src/styles/fonts.css` declares the same set as
  `unicode-range`; a unit test keeps the two equal, and an e2e test fails if any
  page, project fixtures included, renders a character outside it.
- Only B612 400 is preloaded: it draws the LCP element of every page (the summary
  paragraph, a body paragraph or the contact links, measured on desktop and
  mobile). Bold and Mono load from the stylesheet.
- A `.woff2` entry in `budget.json` guards the total.

## Alternatives

- **`pyftsubset` from fonttools**: the same result within a few bytes, but it
  adds a Python toolchain to a Node repository.
- **Subsetting but keeping hinting**: about 50 700 bytes instead of 34 748; hinting is
  most of the saving, subsetting alone removes under 3 KB.
- **Inlining the CSS or the fonts**: audits found no time to save, and an
  external stylesheet keeps the CSP free of style hashes ([0007](0007-csp-hashes-at-build.md)).

## Consequences

- Before → after (bytes): B612 400 21 160 → 11 616, B612 700 13 244 → 11 796,
  B612 Mono 400 19 048 → 11 336; 53 452 → 34 748 in all (−35 %).
- Text can render slightly softer at small sizes on Windows. On Linux, glyphs
  lose their hinted widths, so some lines break differently; the visual
  baselines, recorded on Linux ([0010](0010-visual-baselines-on-linux.md)), were
  re-recorded for this change.
- A character outside the set falls back to Verdana or Consolas. Add it to
  `fontRanges`, rerun `pnpm fonts` and commit the files; do the same after
  bumping `@fontsource`.
