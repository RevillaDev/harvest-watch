# 0010. Git branching strategy and Conventional Commits

- **Status**: Accepted
- **Date**: 2026-12-13
- **Deciders**: Developer

## Context

The project needs a simple, predictable branching model, published versions that can be patched,
and readable commit history that can later generate changelogs and versions automatically.

## Decision

- `main` is the **only** long-lived branch. There is **no `develop`** branch.
- `feature/<short-description>` branches are created from `main` and merged back into `main`.
- `release/<major>.<minor>` branches are created from `main` when a version is finished, to validate
  and publish it. Publication is tagged `v<major>.<minor>.0`.
- `bugfix/<short-description>` and `hotfix/<short-description>` branches are created from the
  affected `release/x.y`:
  - `bugfix/*`: bugs found while validating the release, before publication.
  - `hotfix/*`: urgent fixes to an already published version; each one publishes a new patch tag.
  - Both are merged into `release/x.y` and then brought back to `main`.
- `main` and `release/*` change only through reviewed merges.
- Commit messages follow **Conventional Commits 1.0.0** (types, scopes and examples in `CLAUDE.md` §12.3).
- Versions follow **Semantic Versioning 2.0.0**.

## Consequences

- One integration branch keeps the model easy; releases are isolated for stabilization and patches.
- Fixes made on a release must be propagated to `main` deliberately — a checklist item on every
  bugfix/hotfix pull request.
- Conventional Commits enable automatic changelog/version tooling later (not adopted yet).
