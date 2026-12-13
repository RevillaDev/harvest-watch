# 0006. Enter/exit animations with Motion

- **Status**: Accepted
- **Date**: 2026-12-13
- **Deciders**: Developer

> Installed 2026-12-13: `motion` 15.0.2 in `dependencies`. Use it only for enter/exit of unmounting content.

## Context

Some UI needs enter/exit animations (panels, alerts, toasts, map tile selection). Exit animations of
components that unmount are hard to do with CSS alone.

## Options considered

1. **Motion** (`motion`, formerly Framer Motion) — `AnimatePresence` for exit animations, layout
   animations, respects `prefers-reduced-motion`, works with React 19 and SSR.
2. **tw-animate-css** (via shadcn, ADR 0003) — CSS utility animations; enough for simple enter
   effects on Radix components; no JS exit orchestration.
3. **React Spring** — physics-based, larger API, less common for UI enter/exit.

## Decision (proposed)

- Use the `tw-animate-css` utilities that shadcn components already ship for simple transitions.
- Add **Motion** only when the first enter/exit animation of unmounting content is needed; import from
  `motion/react` and use `LazyMotion` + `m` components to keep the bundle small.
- Always honor `prefers-reduced-motion`.

## Dependencies

| Package  | Version (2026-12-13) | Where          | Why                            |
| -------- | -------------------- | -------------- | ------------------------------ |
| `motion` | 15.0.2               | `dependencies` | Runs in the browser at runtime |

```powershell
pnpm add motion
```

## Consequences

Consistent, accessible animations; extra runtime weight only when the first animation is added.
