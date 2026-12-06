# 0023. Colophon links open in a new tab

- Status: accepted
- Date: 2026-12-05

## Context

The colophon links to many outside pages: tools, specifications, references and
the benchmarks and their reruns. A reader checks several of them while reading the
colophon and should not lose their place in it. Opening links in a new tab
without saying so surprises screen reader users (WCAG technique G201).

## Decision

- Every link on the colophon opens in a new tab with
  `target="_blank" rel="noopener noreferrer"`.
- Each link says so to assistive technology: visually hidden text, or the end of
  its `aria-label`, from `colophon.newTab` in both dictionaries.
- Links on the other pages keep opening in the same tab.

## Consequences

The visible page does not change. A new link on the colophon must follow the same
pattern.
