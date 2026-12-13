# Data visualization rules

1. **Pick the form by the job**: change over time → line; comparison → bars; a single headline → KPI
   tile; many exact values → table.
2. **One y-axis per chart.** Two measures with different units → two charts.
3. **Categorical colors in fixed order**, never cycled. Validated palette (light):
   `#257de0` (blue), `#f47230` (orange), `#00b894` (aqua) — passes color-blind separation checks.
   Orange and aqua are below 3:1 contrast on white, so lines must have **direct labels** or a table view.
4. **Sequential** (magnitude, e.g. rainfall on the map): one hue, light → dark:
   `#E8F1FC`, `#b6d5f8`, `#6aabf1`, `#2370cd`, `#0e3d7e`.
5. **Status colors are reserved** for risk levels and always shipped with icon + label.
6. Thin marks: 2 px lines, bars with 4 px rounded top, 2 px gaps between bars.
7. **Hover layer by default**: tooltip on each bar/point; hit targets larger than the mark.
8. Legend for ≥ 2 series; direct labels at line ends when they do not collide.
9. Every chart states its **source, period and data kind** under it.
10. Values above the visible scale are labelled with their number (e.g. extreme rain days).
11. Accessible: `role="img"` + `aria-label` describing the chart, and a table alternative for key charts.
