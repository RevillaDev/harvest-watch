# Design system

Status: Tailwind CSS v4 + shadcn/ui (`base-nova`, Base UI, lucide) installed — [ADR 0003](../adr/0003-styling-tailwind-and-shadcn.md).
Generated components: `app/shared/ui/atoms`. Class merging: `cn` from `~/shared/lib/utils`.
Typography: **Geist** (`@fontsource-variable/geist`, self-hosted) for body, headings and numbers — [ADR 0013](../adr/0013-geist-font-and-shadcn-file-names.md).

## Principles

- Tailwind utilities only; tokens live in `@theme` inside `app/app.css`, the single CSS file.
- Data first: numbers in tabular figures, every figure with source and date.
- Status is never color alone: icon + text label.
- Works at phone width: menus stack, toolbars wrap, wide tables scroll horizontally.
- WCAG 2.1 AA: 4.5:1 text contrast, visible focus, 44 px touch targets, labelled inputs.

## Themes

The app has a **light** and a **dark** theme ([ADR 0014](../adr/0014-light-and-dark-theme-tokens.md)).
Both use shadcn's `neutral` base and the same token names; only the values change. The dark theme is
**follows the operating system preference** (`prefers-color-scheme`): no toggle, no stored choice,
so SSR never shows the wrong theme. `@custom-variant dark` in `app/app.css` points to that media query.

### Core tokens (shadcn, already in `app/app.css`)

Values are the shadcn `neutral` OKLCH values; the hex column is the sRGB equivalent used in the designs.

| Token                  | Light                                     | Dark                      | Use                                        |
| ---------------------- | ----------------------------------------- | ------------------------- | ------------------------------------------ |
| `--background`         | `#ffffff`                                 | `#0a0a0a`                 | Header, inputs                             |
| `--foreground`         | `#0a0a0a`                                 | `#fafafa`                 | Primary text, values                       |
| `--card`               | `#ffffff`                                 | `#171717`                 | Cards                                      |
| `--muted`              | `#f5f5f5`                                 | `#262626`                 | Active nav item, tab list, bar tracks      |
| `--muted-foreground`   | `#737373`                                 | `#a1a1a1`                 | Secondary text, sources, axis labels       |
| `--border`             | `#e5e5e5`                                 | `rgb(255 255 255 / 10%)`  | Card borders, table lines, grid            |
| `--input`              | `#e5e5e5`                                 | `rgb(255 255 255 / 15%)`  | Input and select borders                   |
| `--primary`            | `#171717`                                 | `#e5e5e5`                 | Primary buttons                            |
| `--primary-foreground` | `#fafafa`                                 | `#171717`                 | Text on primary buttons                    |
| `--destructive`        | `oklch(0.577 0.245 27.3)`                 | `oklch(0.704 0.191 22.2)` | Destructive actions                        |
| `--radius`             | `0.625rem` (10 px)                        | same                      | Buttons, inputs (`lg`); cards `xl` (14 px) |
| Card shadow            | `shadow-xs` (`0 1px 2px rgb(0 0 0 / 5%)`) | same                      | Every solid card; dashed notices have none |

### Harvest Watch tokens (added to `app/app.css` with the first component that uses them)

In `app/app.css` so far: `--page`; `--status-serious`, `--status-warning`, `--status-good` with their
`-surface` and `-text` pairs (2026-12-13, ENFEN status chip); `--status-critical` with its pairs
(2026-12-13, ENFEN magnitude chips: extraordinaria critical, fuerte serious, moderada and débil
warning, as in the canvas).

Declare each in `:root` and in `@media (prefers-color-scheme: dark) { :root { … } }`, and map it in `@theme inline` (`--color-<name>: var(--<name>)`)
so Tailwind generates `bg-<name>`, `text-<name>`…

| Token                       | Light     | Dark                    | Use                                |
| --------------------------- | --------- | ----------------------- | ---------------------------------- |
| `--page` (in `app.css`)     | `#fafafa` | `#0a0a0a`               | Page background behind cards       |
| `--status-critical`         | `#dc3c3d` | `#dc3c3d`               | Icon / dot for "Muy alto"          |
| `--status-serious`          | `#f18a59` | `#f18a59`               | Icon / dot for "Alto"              |
| `--status-warning`          | `#fbb315` | `#fbb315`               | Icon / dot for "Vigilar"           |
| `--status-good`             | `#0aac23` | `#0aac23`               | Icon / dot for "Estable"           |
| `--status-critical-surface` | `#fef2f2` | `rgb(220 60 61 / 16%)`  | Status chip background             |
| `--status-critical-text`    | `#b91c1c` | `#fca5a5`               | Status chip text, critical figures |
| `--status-serious-surface`  | `#fff7ed` | `rgb(241 138 89 / 16%)` |                                    |
| `--status-serious-text`     | `#9a3412` | `#fdba74`               |                                    |
| `--status-warning-surface`  | `#fffbeb` | `rgb(251 179 21 / 14%)` |                                    |
| `--status-warning-text`     | `#92400e` | `#fcd34d`               |                                    |
| `--status-good-surface`     | `#f0fdf4` | `rgb(10 172 35 / 16%)`  |                                    |
| `--status-good-text`        | `#166534` | `#86efac`               |                                    |
| `--status-info-surface`     | `#eff6ff` | `rgb(51 140 237 / 16%)` | Informational chip                 |
| `--status-info-text`        | `#1e40af` | `#93c5fd`               |                                    |
| `--alert-surface`           | `#fef2f2` | `rgb(220 60 61 / 10%)`  | ENFEN alert banner background      |
| `--alert-border`            | `#fecaca` | `rgb(220 60 61 / 35%)`  | ENFEN alert banner border          |
| `--alert-text`              | `#7f1d1d` | `#fecaca`               | ENFEN alert banner text            |
| `--highlight-surface`       | `#eff6ff` | `rgb(51 140 237 / 12%)` | "Today" card in the 7-day forecast |
| `--highlight-border`        | `#bfdbfe` | `rgb(51 140 237 / 40%)` |                                    |

Chart colors reuse shadcn's `--chart-1`…`--chart-5` slots (values in
[data-visualization.md](data-visualization.md)). The logo keeps its own orange `#F47230`; it is not a UI token.

Status colors (dot/icon) are fixed in both themes; their chip surface and text change per theme so
every label keeps at least 4.5:1 contrast. Status is never shown by color alone: icon + label.

## Component inventory

Built:

| Component               | Level    | File                                                | Notes                                                                                                                                                                                                                                           |
| ----------------------- | -------- | --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`                | atom     | `app/shared/ui/atoms/button.tsx`                    | Generated by shadcn                                                                                                                                                                                                                             |
| `SiteHeader`            | organism | `app/shared/ui/organisms/SiteHeader.tsx`            | Logo + product name (link to `/`), "Secciones" navigation; the current section has `aria-current="page"`                                                                                                                                        |
| `SiteFooter`            | organism | `app/shared/ui/organisms/SiteFooter.tsx`            | Reminder that every figure shows source, date and data kind                                                                                                                                                                                     |
| `SourceTag`             | molecule | `app/shared/ui/molecules/SourceTag.tsx`             | "Fuente: NOAA CPC · 2 dic 2026 · Dato oficial"; kind in words: Dato oficial, Modelo (estimación), Calculado por Harvest Watch                                                                                                                   |
| `UnavailableDataNotice` | molecule | `app/shared/ui/molecules/UnavailableDataNotice.tsx` | Block title + icon + message when a source did not answer; dashed border                                                                                                                                                                        |
| `PendingSourceNotice`   | molecule | `app/shared/ui/molecules/PendingSourceNotice.tsx`   | Block title + badge "Fuente por integrar" (icon + text) + where the data will come from, while a manual record (ADR 0019) is empty                                                                                                              |
| `SiteSearch`            | molecule | `app/shared/ui/molecules/SiteSearch.tsx`            | Header search on the Base UI Autocomplete: regions and foods, plus the districts and provinces a `remoteSearchPath` loader returns (fetcher, 2 letters or more), accent-insensitive, Enter or click opens the entry, "Sin resultados para «…»." |
| `FilterSelect`          | molecule | `app/shared/ui/molecules/FilterSelect.tsx`          | Labelled native select for GET filter forms; remounts when its default value changes                                                                                                                                                            |
| `CsvDownloadLink`       | molecule | `app/shared/ui/molecules/CsvDownloadLink.tsx`       | "Descargar CSV" link with a download icon, for a resource route                                                                                                                                                                                 |
| `AppShell`              | template | `app/shared/ui/templates/AppShell.tsx`              | Header, optional `notice` slot (e.g. the ENFEN alert, filled by a feature), `main`, footer; `bg-page`                                                                                                                                           |

Formatting helpers in `app/shared/lib` (no `Intl`, so server and browser render the same text):
`formatDecimal` / `formatSignedDecimal` (decimal comma, true minus sign `−`, `+` for positive, no
sign when the value rounds to zero) and `formatShortDate` (`2 dic 2026`, September is `set`).

The list of sections lives in `app/root.tsx` (`SITE_SECTIONS`); each feature adds its entry when its
route is registered. The logo is the static asset `public/logo.svg`.

Planned:

- **atoms**: Badge, Input, Select, Label, Icon, Tooltip
- **molecules**: StatusChip (icon + label + level), PriceChange, KpiValue, LegendItem
- **organisms**: KpiCard, DataTable, RegionTileMap, ForecastStrip, EventFeed, LineChart, BarChart, AlertBanner
- **templates**: DashboardTemplate, DetailTemplate

Reference designs: the "Monitor El Niño Perú: pantallas" canvas — 5 screens in light mode and the same 5 in dark mode. What the app still lacks is tracked in [the design gap inventory](../project/design-gap-inventory.md).

Charts: see [data-visualization.md](data-visualization.md).
