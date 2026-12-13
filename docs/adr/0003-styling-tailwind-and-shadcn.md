# 0003. Styling: Tailwind CSS v4 + shadcn/ui

- **Status**: Proposed
- **Date**: 2026-12-13
- **Deciders**: Developer (pending)

## Context

Requirement: no hand-written `.css` / `.js` files; all styling through a design-system framework.
React Router v8 has **no design system of its own**. The `create-react-router` template already
installed **Tailwind CSS 4.2** (`tailwindcss`, `@tailwindcss/vite`) with one entry file `app/app.css`.

The UI needs accessible interactive primitives (tabs, select, dialog, tooltip, dropdown, table) for
dashboards and data screens.

## Options considered

1. **Tailwind CSS + shadcn/ui** — shadcn copies accessible components (built on Radix primitives and
   Tailwind) into the repo; we own and adapt the code; first-class React Router guide; Tailwind v4 and
   OKLCH tokens supported. No runtime CSS-in-JS.
2. **Chakra UI v3** — complete library with its own styling engine (Emotion/Panda). Duplicates Tailwind,
   adds runtime styling cost and SSR setup; we would drop the installed Tailwind.
3. **Tailwind only** — must build accessible primitives (focus traps, keyboard navigation) by hand. Slow and risky.

## Decision (proposed)

Keep **Tailwind CSS v4** as the only styling mechanism and add **shadcn/ui** for accessible primitives.

- `app/app.css` stays the **only** CSS file: `@import "tailwindcss"`, design tokens in `@theme`
  and shadcn's theme variables. No component CSS.
- shadcn components are generated into `app/shared/ui/atoms` / `molecules` (configure `components.json`
  aliases accordingly) and are the base of the Atomic Design system.
- Icons: `lucide-react` (shadcn default).

## Dependencies

shadcn's CLI is run with `pnpm dlx` (nothing installed globally). The CLI then adds packages; review
the diff before accepting it.

| Package | Version (2026-12-13) | Where | Why |
|---|---|---|---|
| `shadcn` (CLI) | 4.24.1 | not installed (`pnpm dlx`) | Generates components and `components.json` |
| `class-variance-authority` | 0.7.1 | `dependencies` | Component variants at runtime |
| `clsx` | 2.1.1 | `dependencies` | Conditional class names at runtime |
| `tailwind-merge` | 3.7.3 | `dependencies` | Resolves conflicting Tailwind classes at runtime |
| `lucide-react` | 1.91.0 | `dependencies` | Icons rendered in the UI |
| `tw-animate-css` | 1.4.0 | `devDependencies`* | shadcn's CSS animation utilities, imported in `app/app.css` and compiled at build time |
| Radix primitives (added per component) | latest | `dependencies` | Accessible behavior at runtime |

\* `tw-animate-css` is consumed by Tailwind at build time; the shadcn CLI may place it in
`dependencies` — either works, `devDependencies` is the stricter choice for an SSR app that bundles CSS.

```powershell
pnpm dlx shadcn@latest init
```

Official guide: https://ui.shadcn.com/docs/installation/react-router

## Consequences

- Accessible, themeable components we fully own; no extra runtime styling engine.
- Generated code must be reviewed and kept in `shared/ui`; upgrades are manual (re-run the CLI per component).
- `app/app.css` grows with tokens, but stays the single CSS file.
