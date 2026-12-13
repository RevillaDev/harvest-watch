# Changelog

All notable changes to this project. Newest first.
Format: `## YYYY-MM-DD — <type>: <summary>` followed by the affected areas.
Types follow Conventional Commits: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.

## 2026-12-13 — build: resolve `~/` imports in architecture lint rules

- `eslint-import-resolver-typescript` installed by the developer; `eslint.config.ts` uses it so
  `eslint-plugin-boundaries` checks imports written with the `~/` alias.
- ADR 0012 accepted; ADR 0008 note updated.

## 2026-12-13 — build: install accepted ADR dependencies and tooling configuration

- Dependencies installed by the developer for ADRs 0003, 0004, 0005, 0006, 0007, 0008, 0009 and 0011.
- shadcn/ui initialised (`base-nova`, Base UI, neutral, lucide); generated files moved to
  `app/shared/ui/atoms/button.tsx` and `app/shared/lib/utils.ts`; `components.json` aliases point to `shared/`.
- Added `vitest.config.ts`, `vitest.setup.ts`, `eslint.config.ts` (typescript-eslint, react-hooks,
  architecture boundaries), `prettier.config.ts`, `.prettierignore`, `commitlint.config.ts`, `lefthook.yml`.
- Added scripts `test`, `test:run`, `coverage`, `lint`, `format`, `format:check`, `prepare`; ignored `/coverage/`.
- ADRs 0003–0006, 0008, 0009 and 0011 accepted; 0007 installed but not enabled (spike pending);
  ADR 0012 proposed (TypeScript import resolver so boundary rules check `~/` imports).
- `CLAUDE.md` §2, §7, §9, §12, §13 and §14 updated to the installed stack and commands.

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
