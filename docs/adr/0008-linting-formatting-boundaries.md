# 0008. Linting, formatting and architecture boundaries

- **Status**: Accepted
- **Date**: 2026-12-13
- **Deciders**: Developer

> Installed 2026-12-13 in `devDependencies`: `eslint` 10.17.0, `typescript-eslint` 8.75.0,
> `eslint-plugin-boundaries` 7.4.5, `eslint-plugin-react-hooks` 7.1.1, `jiti` 2.7.0 (loads
> `eslint.config.ts`), `prettier` 3.10.2, `prettier-plugin-tailwindcss` 0.8.1.
> Configuration: `eslint.config.ts`, `prettier.config.ts`, `.prettierignore`. Scripts: `lint`, `format`,
> `format:check`. Imports written with the `~/` alias are resolved through
> `eslint-import-resolver-typescript` (ADR 0012).

## Context

The template has no linter or formatter. The architecture (ADR 0002) needs automatic enforcement:
`domain` must not import React or infrastructure, and features must only be imported through `index.ts`.

## Options considered

1. **ESLint + typescript-eslint + eslint-plugin-boundaries + eslint-plugin-react-hooks, with Prettier** —
   the boundaries plugin enforces layer and feature rules; hooks plugin includes React Compiler checks.
2. **Biome** — single fast tool for lint + format, but no equivalent of the boundaries plugin.

## Decision (proposed)

Option 1. Boundary rules:

- `domain` → may import only `domain` and `shared/domain`.
- `application` → `domain`, `shared/domain`, `shared/application`.
- `infrastructure` → `domain`, `application`, `shared/*` (not `presentation`).
- `presentation` → `application` (types), `shared/ui`, `shared/lib`.
- Cross-feature imports only via `features/<name>/index.ts`.

## Dependencies

All **`devDependencies`** (development and CI only):

| Package                       | Version (2026-12-13)                             |
| ----------------------------- | ------------------------------------------------ |
| `eslint`                      | 10.17.0                                          |
| `typescript-eslint`           | latest at install time                           |
| `eslint-plugin-boundaries`    | 7.4.5                                            |
| `eslint-plugin-react-hooks`   | 7.1.1                                            |
| `prettier`                    | 3.10.2                                           |
| `prettier-plugin-tailwindcss` | latest at install time (orders Tailwind classes) |

```powershell
pnpm add -D eslint typescript-eslint eslint-plugin-boundaries eslint-plugin-react-hooks prettier prettier-plugin-tailwindcss
```

Config files are written in TypeScript (`eslint.config.ts`, `prettier.config.ts`) to respect the
"no `.js` files" rule. ESLint loads TypeScript configs through `jiti`; if the installed ESLint asks
for it, add `jiti` as a `devDependency` (suggest it first).

## Consequences

Architecture violations fail the lint step; consistent formatting and class ordering.
