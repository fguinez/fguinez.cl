# Workflow rules

- `ci.yml` runs on every PR and on `main`; `CI passed` aggregates every gate and is the
  required check in the `main` ruleset. Renaming a job or check means updating the ruleset.
- Docs-only changes skip heavy jobs through the `changes` path filter; keep that list in sync
  when adding top-level folders.
- Pin every action to a full commit SHA with its version in a trailing comment.
- Set `permissions: {}` at the workflow level and grant the least each job needs.
- Use `persist-credentials: false` on checkout unless the job pushes.
- Never interpolate untrusted input (`github.event.*` text, `inputs.*`) into `run:`; pass it through `env:`.
- Shared steps live in composite actions under `.github/actions/`; deploy logic in reusable
  workflows (`preview.yml`, `deploy.yml`, `rollback.yml`).
- Reusable workflows declare the secrets they use under `workflow_call.secrets`, and callers pass
  them by name; never `secrets: inherit`.
- Every job that reads `CLOUDFLARE_API_TOKEN` declares `environment:` (`production` or `preview`).
  Callers still pass `CLOUDFLARE_API_TOKEN` by name: a declared secret the caller does not pass
  resolves to an empty string, even inside an environment job, and the environment's value only
  reaches the called job when it is passed.
- Run the `cloudflare-gate` action as a step of the environment job and guard the later steps with
  its output. Production jobs (`deploy.yml`, `rollback.yml`) pass `required: "true"` so a missing
  secret fails the run; only preview jobs skip with a notice (fork PRs get no secrets).
- The Playwright container tag in `ci.yml` and `visual-baselines.yml` must match `@playwright/test`
  and carries its digest (`image:tag@sha256:…`); bump both in the Dependabot PR that updates the
  package (`docker buildx imagetools inspect <image:tag>` prints the digest).
- Reference in-repo actions and reusable workflows with the self-repository syntax (`uses: $/.github/…`),
  not `./`.
- zizmor (`zizmor.yml`) audits every workflow and reports to code scanning; its settings live in
  `.github/zizmor.yml`. Fix a finding or suppress it with a `# zizmor: ignore[<audit>]` comment
  that says why.
- `production-check.yml` runs weekly against the live site and needs no secrets; keep it free of
  deploy credentials.
- Biome formats workflow YAML too: run `pnpm format` before committing.
