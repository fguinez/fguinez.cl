# 0005. Localized routes and typed UI dictionaries

- Status: accepted
- Date: 2026-12-04

## Context

Spanish lives at `/` and English at `/en/`. Each language is written as native
copy, so slugs should be native too (`/experiencia/`, `/en/experience/`), and the
language switcher must keep the reader on the same page.

## Decision

- `src/lib/i18n/routes.ts` maps each language-independent page (`home`,
  `experience`, `projects`, `contact`, a project by slug) to its path per locale.
  The switcher, `hreflang` links and canonical URLs all derive from that map.
- UI strings live in one dictionary per locale (`src/lib/i18n/ui/*.ts`), each
  checked against the `UiDictionary` interface, so a missing string fails type checking.
- A project exists once per locale with the same slug; the build fails if a translation is missing.
- The projects index uses a rest parameter (`[...index].astro`) so it is not built
  at all while there are no projects, and the nav link is hidden in the same case.

## Alternatives

- **Astro's `getRelativeLocaleUrl`**: assumes identical slugs across locales.
- **An i18n library**: runtime cost and a dependency for a few dozen strings.

## Consequences

- Adding a locale means a dictionary, a column in the route map and its pages.
