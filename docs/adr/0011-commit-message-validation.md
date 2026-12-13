# 0011. Validate commit messages and branch names automatically

- **Status**: Accepted
- **Date**: 2026-12-13
- **Deciders**: Developer

> Installed 2026-12-13 in `devDependencies`: `@commitlint/cli` 21.3.0, `@commitlint/config-conventional`
> 21.3.0, `lefthook` 2.3.2. Configuration: `commitlint.config.ts` (header and body lines ≤ 72, scopes
> limited to the project list) and `lefthook.yml` (`commit-msg`, `pre-push` branch-name check with an
> inline Node script). The `prepare` script runs `lefthook install` on every `pnpm install`.

## Context

ADR 0010 requires Conventional Commits and fixed branch prefixes. Without automation, a wrong message
or branch name is only caught in review.

## Options considered

1. **commitlint + lefthook** — commitlint checks the message against the Conventional Commits preset;
   lefthook runs Git hooks from one config file, written in YAML (no `.js` file), fast, no shell scripts.
2. **commitlint + husky** — very common; hooks are shell scripts under `.husky/`.
3. **No tooling** — rely on review only.

## Decision (proposed)

Option 1, with these hooks:

- `commit-msg`: `commitlint --edit` with `@commitlint/config-conventional` and the project's scopes.
- `pre-push`: reject branch names that do not match
  `^(main|feature/[a-z0-9-]+|release/[0-9]+\.[0-9]+|bugfix/[a-z0-9-]+|hotfix/[a-z0-9-]+)$`.
- Later, when ADRs 0005 and 0008 are accepted: `pre-commit` runs lint and the related tests.

The commitlint configuration is written as `commitlint.config.ts` to respect the "no `.js` files" rule.

## Dependencies

Development tooling only, so all are **`devDependencies`**:

| Package                           | Version (2026-12-13) | Where             |
| --------------------------------- | -------------------- | ----------------- |
| `@commitlint/cli`                 | 21.3.0               | `devDependencies` |
| `@commitlint/config-conventional` | 21.3.0               | `devDependencies` |
| `lefthook`                        | 2.3.2                | `devDependencies` |

```powershell
pnpm add -D @commitlint/cli @commitlint/config-conventional lefthook
pnpm lefthook install
```

## Consequences

Wrong messages and branch names are rejected locally before they reach review. Hooks can be skipped
with `--no-verify`, so CI should run the same commitlint check when CI is set up.
