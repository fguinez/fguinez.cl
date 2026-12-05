# 0008. release-please for versions and the changelog

- Status: accepted
- Date: 2026-12-04

## Context

Releases follow SemVer with a `CHANGELOG.md` generated from Conventional Commits,
and `main` is protected, so nothing may push to it directly.

## Decision

`googleapis/release-please-action` keeps an open release PR that bumps the version
and the changelog. Merging it tags `vX.Y.Z` and opens a draft GitHub release; the
release workflow attaches the built site, its SBOM and their Sigstore bundles, then
publishes it. Immutable releases are turned on for the repository once this flow is in
place; they lock a release's assets and tag at publication, so every asset goes on the
draft first. `force-tag-creation` creates the tag with the draft, since GitHub
otherwise tags a draft only when it is published and release-please would not find
the previous release.
Versions stay `0.x` until the site launches; a `Release-As: 1.0.0` footer cuts 1.0.0.

## Alternatives

- **semantic-release**: releases on every push and needs to push the changelog to
  `main`, which the ruleset forbids.
- **Changesets**: built for multi-package repos and asks for a file per change.

## Consequences

- Pull requests opened with the default `GITHUB_TOKEN` do not trigger other
  workflows, so the release PR gets no CI unless a `RELEASE_PLEASE_TOKEN` secret
  (a fine-grained token limited to this repository) is set.
- A release that fails between the draft and publication stays a draft: re-run the
  release job (uploads use `--clobber`) or publish it by hand once its assets are
  complete.
- Production deploys come from `main`; each one is tagged with its commit SHA in
  Cloudflare, and each release tag points at a commit that was deployed.
