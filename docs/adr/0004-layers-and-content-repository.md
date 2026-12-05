# 0004. One-way layers and a content repository

- Status: accepted
- Date: 2026-12-04

## Context

Content (profile, CV, projects) arrives separately from design, and three
designs will be built on the same data. Logic must be testable without Astro.

## Decision

Dependencies point one way: `content/` → `lib/` → `components/` + `layouts/` → `pages/`.

- `src/content/schemas.ts` holds the Zod schemas; `src/content.config.ts` maps them to collections.
- `src/content/repository.ts` is the only reader of `astro:content`. It exposes a
  narrow `ContentRepository` interface (a repository, in the pattern sense):
  entries per locale, sorted, with folder layout and file names hidden.
- `src/lib/` is framework-free TypeScript (i18n, dates, project sorting, SEO meta)
  and has full unit coverage.
- Pages only route: each one renders a view from `src/components/views/` with a locale.

## Alternatives

- **Calling `getCollection` from pages**: less code, but every page would repeat
  the locale filtering and sorting, and a design change would touch data access.
- **Ports and adapters with dependency injection**: more indirection than a static
  site with one data source needs.

## Consequences

- A design rewrites components, layouts and CSS without touching content or `lib/`.
- Moving content to another source means rewriting one file.
