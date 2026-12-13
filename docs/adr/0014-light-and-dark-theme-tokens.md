# 0014. Light and dark theme tokens

- **Status**: Accepted
- **Date**: 2026-12-13
- **Deciders**: Developer (project owner)

## Context

The first screen designs used a custom palette (warm off-white background, dark-green ink, petrol-blue
header). After shadcn/ui (`base-nova`, `neutral` base, ADR 0003) and Geist (ADR 0013) were installed,
those values no longer matched the components the code will actually render, and there was no dark theme.

The screens were redesigned on shadcn's neutral tokens, and a dark version of every screen was
added to the "Monitor El Niño Perú: pantallas" canvas. The project needs one documented set of tokens
for both themes before the first component is built.

## Options considered

1. **Keep the original custom palette** and override shadcn's tokens — pros: distinct brand look;
   cons: every generated component has to be re-themed, and there is no dark palette to start from.
2. **Use shadcn `neutral` for UI chrome, add only domain tokens** (page background, status, alert,
   highlight, chart steps) in both themes — pros: generated components work as-is in light and dark;
   the custom part is small and limited to what the product needs; cons: a more neutral look, with
   brand color only in the logo and the data.
3. **Light theme only for now** — pros: less work; cons: dark mode added later tends to be an
   automatic inversion, which breaks chart and status contrast.

## Decision

Option 2.

- UI chrome uses the shadcn `neutral` tokens already in `app/app.css` (`:root` and dark values).
- Harvest Watch adds `--page`, `--status-*` (color, surface, text), `--alert-*` and `--highlight-*`
  tokens in both themes, mapped in `@theme inline`. Values: `docs/design-system/overview.md`.
- Chart slots `--chart-1`…`--chart-3` take the validated categorical palette per theme
  (light `#257de0` / `#f47230` / `#00b894`, dark `#338ced` / `#e76624` / `#00a888`); the sequential
  ramp is re-stepped for dark. Rules: `docs/design-system/data-visualization.md`.
- Status dot/icon colors are the same in both themes; status text keeps at least 4.5:1 contrast
  (measured: light ≥ 5.9:1, dark ≥ 8.1:1 on cards).
- **The theme follows the operating system preference** (`prefers-color-scheme`). There is no
  toggle and no stored choice. In `app/app.css`:
  - `@custom-variant dark (&:is(.dark *))` becomes `@custom-variant dark (@media (prefers-color-scheme: dark))`;
  - the dark values move from `.dark { … }` to `@media (prefers-color-scheme: dark) { :root { … } }`;
  - `:root` declares `color-scheme: light dark` so native controls and scrollbars follow the theme.
- The template rule `html, body { @apply bg-white dark:bg-gray-950; … }` is removed; the shadcn base
  layer (`body { @apply bg-background text-foreground }`) and the tokens set the page colors.
- Tokens are added to `app/app.css` together with the first component (and its test) that uses them.

## Dependencies (if any)

None.

## Consequences

- shadcn components need no per-component theming; dark mode comes from the same tokens.
- Brand color is limited to the logo and data colors; the UI looks neutral.
- Every new chart palette must be validated against both surfaces (`#ffffff` and `#171717`).
- The theme is pure CSS: the server renders the same HTML for everyone, so there is no flash of the
  wrong theme on SSR and no cookie, script or client state is needed.
- Users cannot pick a theme different from their system's. If that is requested later, a new ADR
  adds a toggle (cookie read in the root loader to render the `.dark` class on the server).
- shadcn components keep working: they only use the `dark:` variant, which now resolves to the
  media query. Running `shadcn add` does not touch the variant; `shadcn init` would, so re-check
  `app/app.css` after any re-init.
- The reference canvas keeps a light/dark switch in its header only to move between the two sets of
  designs; it is not part of the product.
