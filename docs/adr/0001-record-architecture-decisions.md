# 0001. Record architecture decisions

- **Status**: Accepted
- **Date**: 2026-12-13
- **Deciders**: Developer

## Context

The project requires every change, decision and dependency to be documented and reviewed by the
developer before it is committed.

## Decision

- Significant decisions (architecture, libraries, conventions) are written as ADRs in `docs/adr/`,
  numbered `NNNN-kebab-title.md`, using `0000-template.md`.
- Dependency suggestions are always ADRs with status `Proposed`; only the developer moves them to
  `Accepted` or `Rejected` and installs the package.
- Accepted ADRs are not edited; a new ADR supersedes them.
- Every change also adds an entry to `docs/CHANGELOG.md`.

## Consequences

Decisions are traceable and reviewable. The agent cannot introduce tooling silently.
