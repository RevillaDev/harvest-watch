# Changelog

All notable changes to this project. Newest first.
Format: `## YYYY-MM-DD — <type>: <summary>` followed by the affected areas.
Types follow Conventional Commits: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.

## 2026-12-13 — docs: git branching strategy and conventional commits

- `CLAUDE.md` §12: branch model (`main` only, no `develop`; `feature/*` from `main`; `release/x.y`
  from `main`; `bugfix/*` and `hotfix/*` from `release/x.y`), agent branch rules and Conventional Commits.
- ADR 0010 accepted (branching strategy and Conventional Commits).
- ADR 0011 proposed (commitlint + lefthook to validate messages and branch names).
- Added `docs/project/git-workflow.md`.

## 2026-12-13 — docs: project guidelines and documentation structure

- Added `CLAUDE.md` with the mandatory working rules (architecture, TDD, no agent commits,
  dependency policy, styling, naming, rendering performance, documentation).
- Created `docs/` with: project overview, data sources, architecture overview, design system,
  data-visualization rules, ADR template and ADRs 0001–0009.
- ADR 0001 and 0002 accepted (developer requirements). ADRs 0003–0009 proposed, pending developer approval.
- Moved the El Niño research and the source-validation script to `docs/research/`.
- No application code or dependencies changed.
