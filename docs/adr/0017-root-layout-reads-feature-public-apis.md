# 0017. The root layout may read feature public APIs

- **Status**: Accepted
- **Date**: 2026-12-13
- **Deciders**: Developer

## Context

The ENFEN alert must be visible on every screen, not only on `/el-nino`. The `AppShell` template
already has a `notice` slot, but `app/root.tsx` (the `app-shell` element in ESLint boundaries) may only
import `shared/ui` and `shared/lib`, so it cannot load the ENFEN status nor render a feature's banner.

## Options considered

1. **Banner only on `/el-nino`** — no rule change, but people on other screens miss an official alert.
2. **Root layout reads feature public APIs** — `root.tsx` gets a `loader` that calls a use case
   through a feature's `composition.server.ts` and renders a component exported by the feature's
   `index.ts` in the `AppShell` notice slot. Same rights as a route module.
3. **Move the ENFEN status to `shared/`** — it is El Niño domain, not shared.

## Decision

Option 2. `app/root.tsx` may import `app/features/*/index.ts` and `app/features/*/composition.server.ts`,
exactly like route modules, and nothing else from features. Its `loader` only calls use cases; a
failure there must never break the page (the use case answers "no notice" instead of throwing).

## Consequences

- The root `loader` runs on every navigation, so what it calls must be cheap (today: the ENFEN record,
  already in memory).
- `eslint.config.ts` and `CLAUDE.md` §4.2 updated accordingly.
