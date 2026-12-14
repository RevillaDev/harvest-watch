# Feature: `national-dashboard` — national overview

Folder: `app/features/national-dashboard/` · Route: `/` · Screen: "Panel nacional" (screen 1 of the
reference canvas).

## Purpose

Answer at a glance: **how strong is El Niño today, and where is it hurting crops and prices?** The
screen gathers the headline figures of the other features; it owns no source of its own.

Differences with the reference canvas: [design gap inventory](../project/design-gap-inventory.md).

## Slices

| Slice | Content                                                                                    | Sources                      | Status      |
| ----- | ------------------------------------------------------------------------------------------ | ---------------------------- | ----------- |
| 1     | Key figures: Niño 1+2 weekly anomaly, ONI of the latest season against the strongest peaks | NOAA CPC (through `el-nino`) | In progress |
| 2     | Key figure: Lima inflation over 12 months and the food and beverages index of the month    | BCRP (through `prices`)      | In progress |
| Later | Rain (Open-Meteo, decision 5), region map, news feed, price risk                           | Open-Meteo, INDECI, SISAP    | Not started |

## Slice 1 decisions (2026-12-14, agent proposal within the existing rules)

- The screen composes other features through their public API only: the route loader calls
  `el-nino`'s `composition.server.ts` (`getOceanKeyFigures`), and the page renders the tiles that
  `el-nino/index.ts` exports. No new architecture: routes and feature pages may already import any
  feature's public API (ADR 0008 boundaries).
- **No level chips** ("Extraordinario", "Muy fuerte"): they need a documented rule (inventory,
  panel nacional). The tiles show the value, its period, its source and date.
- The ONI tile compares the latest season with the **two strongest past El Niño peaks** (from the
  same NOAA ONI table, events found by `findElNinoEvents`), in chronological order, and says which
  ones it exceeds. Values with two decimals, as NOAA publishes them.
- Filters "Fecha" and "Región" wait until a figure depends on them (rain, emergencies, prices).

## Slice 2 decisions (2026-12-14, agent proposal within the existing rules)

- The inflation belongs to `prices` (food prices and what they do to the cost of living): its
  adapter, use case and tile live there, and `prices/index.ts` exports the tile.
- BCRPData API, one request for both series, cached 24 h: `PN01273PM` (Lima CPI, % change over 12
  months) and `PN39445PM` (Lima CPI food and beverages, index Dec 2021 = 100). The tile shows the
  latest month with a value, and the food index change against the month before (`calculated`).
- No "Sobre la meta 1–3 %" chip: the BCRP target is policy, not data in this response, so it would
  be a hard-coded figure. It needs the developer's decision.

## Built (slice 1, 2026-12-14)

- `el-nino` application: `getLatestOceanicNinoIndex` (latest ONI season, whether or not it is in
  an El Niño, and the strongest past events, oldest first; provenance `official`) and
  `getOceanKeyFigures` (both figures as `ScreenBlock`s, so one failing source keeps the other).
  Composition: `getOceanKeyFigures()` with the 2 strongest past peaks.
- `el-nino` presentation, exported in `index.ts`: `OceanKeyFigureTiles` (Niño 1+2 tile, the same
  `OceanAnomalyTile` as "El Niño hoy", and the ONI tile). Refactor: `KeyFigureTile`,
  `OceanAnomalyTile` and the ONI season months (`oni-season-months.ts`) have their own files.
- `national-dashboard`: `NationalDashboardPage` ("Indicadores clave" and a link to "El Niño hoy");
  route `/` loads `getOceanKeyFigures()`.
- The past peaks are named by the span of the event as NOAA's ONI defines it, as in "Picos de El
  Niño según el ONI": the 2015-16 event starts in SON 2014, so it reads "2014-16" (the canvas says
  2015-16).
- Real data, 2026-12-14: Niño 1+2 +6,4 °C (week centred on 9 Dec, 0,0 °C against the previous
  week); ONI SON 2026 +2,73 (to 30 Nov), "Supera los picos de 1997-98 (+2,37) y 2014-16 (+2,59)."
  Browser: 1280 px light, 375 px dark, no horizontal scroll.
