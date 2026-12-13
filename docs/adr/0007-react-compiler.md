# 0007. React Compiler for automatic memoization

- **Status**: Proposed — packages installed, spike pending
- **Date**: 2026-12-13
- **Deciders**: Developer (pending spike)

> 2026-12-13: `babel-plugin-react-compiler` 1.0.0, `@rolldown/plugin-babel` 0.3.2 and `@babel/core` 8.1.7
> (required peer of the Babel plugin) are installed in `devDependencies`, but the compiler is **not
> enabled** in `vite.config.ts`. Accept this ADR only after the spike below passes.

## Context

Requirement: when state changes in one place, only that part of the UI re-renders. Manual
`memo` / `useMemo` / `useCallback` everywhere adds noise and mistakes. React Compiler 1.0 memoizes
components and values automatically at build time.

Vite 8 uses `@vitejs/plugin-react` v6, which no longer runs Babel; the compiler is enabled either with
`@rolldown/plugin-babel` + `babel-plugin-react-compiler`, or with the plugin's experimental OXC
compiler option. Neither combination is documented yet for the React Router v8 Vite plugin, so it
must be validated in a spike.

## Decision (proposed)

1. Spike on a branch: enable the compiler with `@rolldown/plugin-babel` + `babel-plugin-react-compiler`
   placed before `reactRouter()` in `vite.config.ts`; verify SSR build, HMR and the Profiler output.
2. If the spike passes, accept this ADR; manual memoization is then used only where the compiler
   bails out.
3. Architecture rules (state colocation, small components) still apply — the compiler does not fix
   state placed too high.

## Dependencies

Build-time only, so **`devDependencies`**:

| Package                                           | Version (2026-12-13) | Where                             |
| ------------------------------------------------- | -------------------- | --------------------------------- |
| `babel-plugin-react-compiler`                     | 1.0.0                | `devDependencies`                 |
| `@rolldown/plugin-babel`                          | 0.3.2                | `devDependencies`                 |
| `eslint-plugin-react-hooks` (compiler lint rules) | 7.1.1                | `devDependencies` (with ADR 0008) |

```powershell
pnpm add -D babel-plugin-react-compiler @rolldown/plugin-babel
```

References: https://react.dev/learn/react-compiler/installation

## Consequences

Fewer manual memo hooks and fewer unnecessary re-renders; one more build step to keep compatible with
React Router and Vite upgrades.
