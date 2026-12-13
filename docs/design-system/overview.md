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

## Tokens (from the approved screen designs)

| Token                     | Value              | Use                               |
| ------------------------- | ------------------ | --------------------------------- |
| `--color-background`      | `#F4F5F1`          | Page background                   |
| `--color-surface`         | `#FFFFFF`          | Cards                             |
| `--color-ink`             | `#15201B`          | Primary text                      |
| `--color-ink-muted`       | `#56615B`          | Secondary text, sources           |
| `--color-border`          | `#E1E5DF`          | Lines, card borders               |
| `--color-brand`           | `#0F3D4A`          | Header, primary buttons           |
| `--color-accent`          | `#F47230`          | Highlights (e.g. selected tile)   |
| `--color-status-critical` | `#DC3C3D`          | "Muy alto" / critical             |
| `--color-status-serious`  | `#F18A59`          | "Alto"                            |
| `--color-status-warning`  | `#FBB315`          | "Vigilar"                         |
| `--color-status-good`     | `#0AAC23`          | "Estable"                         |
| `--font-sans`             | Geist Variable     | Body and numbers (`tabular-nums`) |
| `--font-heading`          | `var(--font-sans)` | Headings (shadcn token)           |

These are added to `@theme` when the first component that uses them is built (with its test).

## Component inventory (planned)

- **atoms**: Button, Badge, Input, Select, Label, Icon, Tooltip
- **molecules**: StatusChip (icon + label + level), SourceTag (source · date · kind), PriceChange, KpiValue, LegendItem
- **organisms**: KpiCard, DataTable, RegionTileMap, ForecastStrip, EventFeed, LineChart, BarChart
- **templates**: AppShell (header, alert bar, footer), DashboardTemplate, DetailTemplate

Reference designs: the "Monitor El Niño Perú: pantallas" canvas (5 screens).

Charts: see [data-visualization.md](data-visualization.md).
