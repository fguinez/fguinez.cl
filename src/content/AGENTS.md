# Content rules

Data only: no styling, no markup beyond Markdown. Schemas are in [`schemas.ts`](schemas.ts);
`pnpm check` and `pnpm build` validate every file against them.

## Facts

- Every fact comes from its source (the CV PDFs, or the owner). Never invent or
  "improve" names, dates, employers, titles or numbers.
- Each locale is written as native copy, not a translation of the other.
- A fact that is not known yet stays out, or is written as a visible placeholder in brackets; never guess.

## Layout

| Collection   | Files                                     | Notes                                                                                                                                                                    |
| ------------ | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `profile`    | `profile/<locale>.yaml`                   | `name`, `headline`, `summary` (`*text*` renders as emphasis), optional `familyName` (the surnames that end `name`), `location`                                                                                        |
| `experience` | `experience/<locale>/<slug>.md`           | `organization`, `role`, `start`, optional `kind` (`work` default, `extracurricular`), `end` (absent = current), `location`, `url`, `highlights`, `stack`, `order` (ties) |
| `education`  | `education/<locale>/<slug>.md`            | `institution` (a name, or a list of names for several schools in one period), `program`, `start`, optional `end`, `location`, `url`, `highlights`                       |
| `research`   | `research/<locale>/<slug>.md`             | `title`, optional `start`, `end`, `url`, `highlights`, `order`                                                                                                           |
| `skills`     | `skills/<locale>.yaml`                    | `groups: [{ name, items, category? }]`                                                                                                                                   |
| `links`      | `links/<id>.yaml` (shared by all locales) | `kind` (`email`, `github`, `linkedin`, `website`, `other`), `url` (`https:` or `mailto:`), optional `label`, `order`                                                     |
| `projects`   | `projects/<locale>/<slug>.md`             | see below                                                                                                                                                                |
| `colophon`   | `colophon/<locale>.yaml`                  | `measures: [{ area, name, detail, url?, reference? }]`, `benchmarks: [{ tool, checks, url, site, reference?, status, result?, note?, measured? }]`; `detail` allows `[label](https://…)` links; see [ADR 0022](../../docs/adr/0022-colophon-page.md) |

Dates are `YYYY` or `YYYY-MM`; colophon `measured` dates are `YYYY-MM-DD`. URLs are `https:` only. Unknown fields fail the build.

## Projects

One file per locale with the **same slug**; the build fails if a translation is missing.

```yaml
---
name: Project name
summary: One sentence.
year: 2025
role: What you did
stack: [Astro, TypeScript]
status: active # active | paused | archived
repository: https://github.com/fguinez/<repo> # optional
live: # optional: either a URL...
  url: https://example.com/
# ...or a subdomain served at https://<label>.fguinez.cl/
#  subdomain: <label>
cover: # optional, image next to the file
  src: ./cover.png
  alt: What the image shows
order: 0 # optional; lower comes first, then newest year
---
Longer description in Markdown.
```

Test fixtures live in `tests/fixtures/` and never ship.
