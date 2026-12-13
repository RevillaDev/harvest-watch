# 0009. Client state: URL first, a store with selectors only when needed

- **Status**: Accepted
- **Date**: 2026-12-13
- **Deciders**: Developer

> Installed 2026-12-13: `zustand` 5.1.0 in `dependencies`. The order of preference below still applies.

## Context

Screens have filters (region, product, date range), selections (map tile) and layer toggles. Updating
any of them must re-render only the components that read them. React Context re-renders every
consumer when its value changes.

## Decision (proposed)

Use, in this order:

1. **Server data** from route `loader`s (never copied into state).
2. **URL search params** for shareable filters and selections (region, product, period).
3. **Local component state** colocated in the leaf component (hover, open/closed).
4. **A store with selectors** — **Zustand** — only for client state shared by distant components that
   changes often (e.g. the selected tile shared by the map and the side panel). Components subscribe
   with selectors so only readers of the changed slice re-render.

React Context is reserved for stable, rarely changing values (theme, locale, injected services).

## Dependencies (only when step 4 is first needed)

| Package   | Version (2026-12-13) | Where          | Why                            |
| --------- | -------------------- | -------------- | ------------------------------ |
| `zustand` | 5.1.0                | `dependencies` | Runs in the browser at runtime |

```powershell
pnpm add zustand
```

## Consequences

Minimal re-renders by construction; one small dependency only if the need appears.
