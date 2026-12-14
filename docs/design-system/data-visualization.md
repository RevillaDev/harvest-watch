# Data visualization rules

1. **Pick the form by the job**: change over time → line; comparison → bars; a single headline → KPI
   tile; many exact values → table.
2. **One y-axis per chart.** Two measures with different units → two charts.
3. **Categorical colors in fixed order**, never cycled. Each theme has its own validated steps
   (same hues, re-stepped for the surface — never an automatic flip):

   | Slot | shadcn token | Light (on `#ffffff`) | Dark (on `#171717`) |
   | ---- | ------------ | -------------------- | ------------------- |
   | 1    | `--chart-1`  | `#257de0` blue       | `#338ced` blue      |
   | 2    | `--chart-2`  | `#f47230` orange     | `#e76624` orange    |
   | 3    | `--chart-3`  | `#00b894` aqua       | `#00a888` aqua      |

   The values are set in `app/app.css` (2026-12-13; until then the shadcn grays were still there).
   Both pass the palette validator (lightness band, chroma, color-blind separation ΔE 12.6 light /
   12.8 dark, normal-vision ΔE ≥ 27). In light mode orange and aqua are below 3:1 contrast on white,
   so lines must have **direct labels** or a table view; in dark mode all three clear 3:1.

4. **Sequential** (magnitude, e.g. rainfall on the map): one hue (blue). Light theme goes light → dark
   (`#e8f1fc`, `#b6d5f8`, `#6aabf1`, `#2370cd`, `#0e3d7e`); dark theme goes dark → light, so the
   largest value is always the one that stands out from the surface
   (`#1d2b3f`, `#0f4a96`, `#1b64be`, `#338ced`, `#84b9f3`). Text on a filled cell picks white or
   near-black by contrast against that cell, never by step index alone. Tokens: `scale-1`…`scale-5` for the fill and `on-scale-1`…`on-scale-5` for its text (light: near-black on steps 1–3, white on 4–5; dark: white on 1–3, near-black on 4–5; every pair at least 4.5:1). Used by the region map.
   Observed / today / forecast bars (rain chart): light `#257de0` / `#1757ac` / `#9dc8f7`,
   dark `#338ced` / `#84b9f3` / `#1b4f8f`; the legend names each.
5. **Status colors are reserved** for risk levels and always shipped with icon + label. Their dot/icon
   colors are the same in both themes; chip surface and text come from the `--status-*` tokens in
   [overview.md](overview.md).
6. Thin marks: 2 px lines, bars with 4 px rounded top, 2 px gaps between bars.
7. **Hover layer by default**: tooltip on each bar/point; hit targets larger than the mark.
8. Legend for ≥ 2 series; direct labels at line ends when they do not collide.
9. Every chart states its **source, period and data kind** under it.
10. Values above the visible scale are labelled with their number (e.g. extreme rain days).
11. Accessible: `role="img"` + `aria-label` describing the chart, and a table alternative for key charts.
12. **Dark mode is designed, not inverted**: axes and grid use `--muted-foreground` / `--border`,
    bar tracks use `--muted`, and every palette above is re-validated against the dark card surface.
