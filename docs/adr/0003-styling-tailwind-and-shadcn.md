# 0003. Styling: Tailwind CSS v4 + shadcn/ui

- **Status**: Accepted
- **Date**: 2026-12-13 (proposed and accepted)
- **Deciders**: Developer

## Context

Requirement: no hand-written `.css` / `.js` files; all styling through a design-system framework.
React Router v8 has **no design system of its own**. The `create-react-router` template already
installed **Tailwind CSS 4.2** (`tailwindcss`, `@tailwindcss/vite`) with one entry file `app/app.css`.

The UI needs accessible interactive primitives (tabs, select, dialog, tooltip, dropdown, table) for
dashboards and data screens.

## Options considered

1. **Tailwind CSS + shadcn/ui** — shadcn copies accessible components into the repo; we own and adapt
   the code; first-class React Router support; Tailwind v4 and OKLCH tokens. No runtime CSS-in-JS.
2. **Chakra UI v3** — complete library with its own styling engine. Duplicates Tailwind, adds runtime
   styling cost and SSR setup; we would drop the installed Tailwind.
3. **Tailwind only** — must build accessible primitives (focus traps, keyboard navigation) by hand.

## Decision

Keep **Tailwind CSS v4** as the only styling mechanism and use **shadcn/ui** for accessible primitives.

Installed with `pnpm dlx shadcn@latest init` (CLI 4.24.1):

| Setting (`components.json`) | Value                                                                                                                       |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Style preset                | `base-nova` (compact spacing for data-dense screens)                                                                        |
| Primitive library           | **Base UI** (`@base-ui/react`) — shadcn's default since July 2026; Radix remains supported                                  |
| Base color                  | `neutral` (replaced by Harvest Watch tokens when the first screen is built)                                                 |
| Icons                       | `lucide-react`                                                                                                              |
| Class merging               | `cn` package (shadcn's compiled replacement for `clsx` + `tailwind-merge`)                                                  |
| Aliases                     | components `~/shared/ui`, ui `~/shared/ui/atoms`, utils `~/shared/lib/utils`, lib `~/shared/lib`, hooks `~/shared/ui/hooks` |

- `app/app.css` stays the **only** CSS file: Tailwind, `tw-animate-css`, `shadcn/tailwind.css`, theme
  tokens (`:root`, `.dark`, `@theme inline`) and base layer rules. No component CSS.
- Generated components keep the file names the shadcn CLI produces (e.g. `button.tsx`) so that
  `shadcn add` / `apply` can update them.

## Dependencies (installed)

| Package                      | Version | Where          | Why                                                                               |
| ---------------------------- | ------- | -------------- | --------------------------------------------------------------------------------- |
| `shadcn`                     | 4.24.1  | `dependencies` | `app/app.css` imports `shadcn/tailwind.css` (Tailwind v4 variants and animations) |
| `@base-ui/react`             | 1.9.0   | `dependencies` | Accessible primitives at runtime                                                  |
| `class-variance-authority`   | 0.7.1   | `dependencies` | Component variants at runtime                                                     |
| `cn`                         | 0.5.2   | `dependencies` | Class-name merging at runtime                                                     |
| `lucide-react`               | 1.91.0  | `dependencies` | Icons                                                                             |
| `tw-animate-css`             | 1.4.0   | `dependencies` | CSS animation utilities used by shadcn components                                 |
| `@fontsource-variable/geist` | 5.3.1   | `dependencies` | Geist font added by the preset (see open question)                                |

## Open questions

> Both resolved on 2026-12-13 by [ADR 0013](0013-geist-font-and-shadcn-file-names.md).

- **Font**: the preset set `--font-sans` to Geist, while `app/root.tsx` still loads Inter from Google
  Fonts and the design system specifies Inter + Space Grotesk. Decide one font family and remove the other.
- **File naming**: shadcn files are kebab-case (`button.tsx`), CLAUDE.md §8 asks for `PascalCase.tsx`
  components. Proposed exception: generated shadcn files keep CLI names; our own components follow §8.

## Consequences

- Accessible, themeable components we fully own; no extra runtime styling engine.
- Generated code must be reviewed and kept in `shared/ui`; upgrades are manual (re-run the CLI per component).
