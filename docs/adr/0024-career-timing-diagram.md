# 0024. A timing diagram of the career

- Status: accepted
- Date: 2026-12-25

## Context

The Experience page lists roles and studies in four tables. Several of them
overlap, across tables too, and that is hard to see from periods in text. Some
dates give the month, others only the year, one role is current and one research
entry has no date. The site already reads as a datasheet ([0014](0014-datasheet-design.md)),
and datasheets show what happens at the same time with a timing diagram.

## Decision

- The page opens with one waveform per dated entry, in the groups and order of
  the tables. Geometry is in `src/lib/timing.ts`; `TimingDiagram.astro` draws it
  at build time, with no client script.
- **A date is drawn as wide as it is uncertain.** An edge known by month slopes
  across that month; one known only by year is a hatched band over the whole
  year. When the possible start and end overlap, as in `2017` to `2017`, the
  entry is one cross-hatched band. The caption claims an overlap only for solid
  parts.
- A current entry ends in an arrow, in a column after the last dated year. The
  drawing never reads today's date, so it changes only when the content does.
- Three or more years in a row in which nothing starts or ends become one marked
  axis break. Without it, the school years would take half of the width.
- Undated entries stay out of the drawing, and the caption says so.
- The drawing is one `role="img"` whose name gives the number of entries, the
  first year and what is current. The tables stay the accessible source.
- Names are HTML text and each waveform is its own stretched SVG, so on a phone
  the names wrap above the waveforms and keep their size.

## Alternatives

- **One SVG for everything**: it scales as a whole, so its text is too small to
  read at 375 px, or it needs a second drawing for phones.
- **Positions in `style` attributes**: the CSP ([0007](0007-csp-hashes-at-build.md))
  blocks them.
- **Ending current entries today**: the page and its screenshots would change
  every month.

## Consequences

- The axis is not to scale across a break; the mark and the legend say so.
- A new entry in `src/content/` appears in the drawing with no other change.
