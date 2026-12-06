# 0021. Per-page sitemap `lastmod` from git

- Status: accepted
- Date: 2026-12-05

## Context

The sitemap stamped every URL with the date of the commit being built, so a
documentation or CI commit re-dated every page. Search engines that see `lastmod`
move without the content moving learn to ignore it.

## Decision

- Each URL's `lastmod` is the commit date of the last commit that touched the
  files the page renders from: `pageSources` in `src/lib/sitemap.ts` lists them,
  and `astro.config.ts` asks `git log -1` for those paths.
- A page's sources are its view, its locale's dictionary, and every content entry
  it renders in that locale. The layout reads the profile, experience, education,
  links and the project list (for the description, the JSON-LD and the
  navigation), so every page depends on them; the experience page adds research
  and skills; a project page has its own entry instead of the whole list.
- Shared components, layouts and styles are left out: they change how a page
  looks, not what it says.
- A shallow clone dates every file with its one commit, so the build gives no
  `lastmod` at all there and warns. The CI build, e2e and release jobs fetch the
  full history; the e2e test that every URL has a `lastmod` catches a regression.

## Alternatives

- **The latest commit for every page** (before): untruthful after any commit that
  does not touch content.
- **Dropping `lastmod`**: honest, but loses a signal that is cheap to get right.
- **File modification times**: a fresh checkout sets them all to the checkout time.

## Consequences

- Dates err toward too recent when a shared entry changes (it re-dates every page
  that renders it), and toward too old when only code changes the output: the
  layout, `src/lib/` (meta text, JSON-LD) or a project cover image changed without
  its entry re-dates no page.
- Adding a page or a collection means adding its files to `pageSources`.
