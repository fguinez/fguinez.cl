# 0012. `main` ruleset without a merge queue

- Status: accepted
- Date: 2026-12-04

## Context

`main` is always deployable. GitHub offers merge queues to organization-owned
repositories; this repository belongs to a personal account.

## Decision

A repository ruleset on `main` requires pull requests, the `CI passed` and CodeQL
checks, an up-to-date branch, and linear history (squash or rebase merges only),
and blocks force-pushes and deletion. Requiring an up-to-date branch gives the same
guarantee a queue would: nothing merges untested against the latest `main`.

Signed commits are not required yet, because commit signing is not set up on the
maintainer's machine; requiring it now would block every merge. Add the
`required_signatures` rule once SSH signing is configured.

## Alternatives

- **Moving the repo to an organization** to get a merge queue: overhead for a
  single-maintainer site with a handful of PRs a week.

## Consequences

- With few concurrent PRs, rebasing before merge is cheap.
