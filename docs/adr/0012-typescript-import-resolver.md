# 0012. TypeScript import resolver for architecture lint rules

- **Status**: Accepted
- **Date**: 2026-12-13
- **Deciders**: Developer

> Installed 2026-12-13: `eslint-import-resolver-typescript` 4.4.6 in `devDependencies`, configured in
> `eslint.config.ts`. Verified with temporary files: `~/` imports from `domain` to its own
> `presentation`, to another feature's `domain`, to `shared/lib`, and from a route to a feature's
> `domain` are now reported; allowed `~/` imports (application → domain, presentation → another
> feature's `index.ts`, route → `composition.server.ts`) pass.

## Context

ADR 0008 enforces the layer and feature boundaries with `eslint-plugin-boundaries`. The plugin needs
an import resolver to know which file an import points to. The resolver it bundles
(`eslint-import-resolver-node`) resolves relative imports (`../domain/price`) but **not the `~/`
alias** from `tsconfig.json`, which CLAUDE.md §8 makes the standard way to import.

Verified on 2026-12-13 with temporary files: a relative import from `domain` to `shared/lib` was
reported, but `~/features/<same>/presentation/...` and `~/features/<other>/domain/...` imported from
`domain` were **not** reported. With the current setup most boundary violations would pass silently.

## Options considered

1. **`eslint-import-resolver-typescript`** — reads `tsconfig.json` paths (`~/*`), `.ts`/`.tsx`
   extensions and package `exports`. Works with `eslint-plugin-boundaries` through
   `settings["import/resolver"]`. Its `eslint-plugin-import` peers are optional.
2. **Write imports as relative paths** — breaks CLAUDE.md §8 and makes moves noisy.
3. **Keep the gap** — boundaries only checked for relative imports.

## Decision

Option 1. After installation, `eslint.config.ts` sets:

```ts
"import/resolver": {
  typescript: { project: "./tsconfig.json" },
  node: { extensions: [".ts", ".tsx", ".d.ts"] },
},
```

## Dependencies

| Package                             | Version (2026-12-13) | Where             | Why                                                        |
| ----------------------------------- | -------------------- | ----------------- | ---------------------------------------------------------- |
| `eslint-import-resolver-typescript` | 4.4.6                | `devDependencies` | Used only by ESLint during development and CI; licence ISC |

```powershell
pnpm add -D eslint-import-resolver-typescript
```

## Consequences

Every boundary rule applies to `~/` imports as well; one more dev tool to keep up to date.
