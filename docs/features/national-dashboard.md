# Feature: `national-dashboard` — national overview

Folder: `app/features/national-dashboard/` · Route: `/` · Screen: "Panel nacional" (screen 1 of the
reference canvas).

## Purpose

Answer at a glance: **how strong is El Niño today, and where is it hurting crops and prices?** The
screen gathers the headline figures of the other features; it owns no source of its own.

Differences with the reference canvas: [design gap inventory](../project/design-gap-inventory.md).

## Slices

| Slice | Content                                                                                    | Sources                         | Status      |
| ----- | ------------------------------------------------------------------------------------------ | ------------------------------- | ----------- |
| 1     | Key figures: Niño 1+2 weekly anomaly, ONI of the latest season against the strongest peaks | NOAA CPC (through `el-nino`)    | In progress |
| Later | Lima inflation (BCRP), rain (Open-Meteo, decision 5), region map, news feed, price risk    | BCRP, Open-Meteo, INDECI, SISAP | Not started |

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
