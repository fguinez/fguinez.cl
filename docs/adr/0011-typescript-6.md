# 0011. TypeScript 6 until `astro check` supports 7

- Status: accepted
- Date: 2026-12-04

## Context

The repo takes the newest stable release of every tool. TypeScript 7 is out, but
`@astrojs/check` declares a peer dependency on TypeScript 5 or 6.

## Decision

Pin the newest TypeScript 6 release. Dependabot is told not to propose 7.

## Consequences

- Remove the Dependabot `ignore` rule and upgrade once `@astrojs/check` accepts TypeScript 7.
