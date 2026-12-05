# 0009. Supply-chain defaults

- Status: accepted; the Renovate part is superseded by [0013](0013-dependabot.md)
- Date: 2026-12-04

## Context

A public repo with automated deploys is a target; every third-party action and
package runs with some access.

## Decision

- Every action is pinned to a full commit SHA with the version in a comment, and
  every job declares least-privilege `permissions` (the workflow default is none).
- **Renovate** proposes updates weekly, grouped, after a three-day release age;
  only patch updates merge themselves, and only with green CI. Dependabot stays
  on for security alerts only, so updates do not arrive twice.
- pnpm denies dependency install scripts ([0002](0002-pnpm.md)).
- CodeQL (JavaScript/TypeScript and Actions), dependency review on pull requests,
  secret scanning with push protection, and OpenSSF Scorecard run continuously.
  zizmor audits the workflows and OSV-Scanner checks `pnpm-lock.yaml` against the
  OSV database; both upload SARIF to code scanning, on pull requests, on `main`
  and weekly.
- Releases carry an SPDX SBOM from `pnpm sbom` and Sigstore-signed build provenance
  and SBOM attestations from `actions/attest`, attached as `.sigstore.json` bundles
  so they verify without the GitHub attestations API.

## Alternatives

- **Dependabot version updates**: no grouping across ecosystems as flexible as
  Renovate's and no release-age delay for npm.

## Consequences

- Renovate needs its GitHub App installed on the repository.
- Attestations use Sigstore's classical signatures; no post-quantum option exists there yet.
