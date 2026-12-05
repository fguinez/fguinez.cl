# 0009. Supply-chain defaults

- Status: accepted; the update tool is superseded by [0013](0013-dependabot.md)
- Date: 2026-12-04

## Context

A public repo with automated deploys is a target; every third-party action and
package runs with some access.

## Decision

- Every action is pinned to a full commit SHA with the version in a comment, and
  every job declares least-privilege `permissions` (the workflow default is none).
- Dependabot proposes version and security updates ([0013](0013-dependabot.md)).
- pnpm denies dependency install scripts ([0002](0002-pnpm.md)).
- CodeQL (JavaScript/TypeScript and Actions), dependency review on pull requests,
  secret scanning with push protection, and OpenSSF Scorecard run continuously.
- Releases carry an SPDX SBOM from `pnpm sbom` and Sigstore-signed build provenance
  and SBOM attestations from `actions/attest`.

## Consequences

- Attestations use Sigstore's classical signatures; no post-quantum option exists there yet.
