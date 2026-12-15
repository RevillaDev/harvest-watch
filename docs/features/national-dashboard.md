# Feature: `national-dashboard` — national overview

Folder: `app/features/national-dashboard/` · Route: `/` · Screen: "Panel nacional" (screen 1 of the
reference canvas).

## Purpose

Answer at a glance: **how strong is El Niño today, and where is it hurting crops and prices?** The
screen gathers the headline figures of the other features; it owns no source of its own.

Differences with the reference canvas: [design gap inventory](../project/design-gap-inventory.md).

## Slices

| Slice | Content                                                                                    | Sources                      | Status                                                         |
| ----- | ------------------------------------------------------------------------------------------ | ---------------------------- | -------------------------------------------------------------- |
| 1     | Key figures: Niño 1+2 weekly anomaly, ONI of the latest season against the strongest peaks | NOAA CPC (through `el-nino`) | Done                                                           |
| 2     | Key figure: Lima inflation over 12 months and the food and beverages index of the month    | BCRP (through `prices`)      | Done                                                           |
| 4     | "Mapa por región": cartogram of the 25 departments with two layers and a region summary    | Open-Meteo, INDECI           | Done                                                           |
| 5     | Filters "Región" and "Fecha"                                                               | Open-Meteo, ERA5, SISAP      | Done                                                           |
| Later | News feed                                                                                  | ADR 0018 (alerts rule)       | Dropped: ADR 0018 rejected; see "Últimas novedades" (ADR 0021) |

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
- Developer decision (2026-12-14): read the API with a 24 h cache (about one request a day). When
  the BCRP answers its bot check or anything that is not the expected JSON, the tile says "No
  pudimos obtener los datos del BCRP" instead of a figure.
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

## Built (slice 2, 2026-12-14)

- `prices` infrastructure: `createBcrpLimaConsumerPriceRepository` (port
  `LimaConsumerPriceRepository`; zod schema for the BCRP response; months `Nov.2026`; `"n.d."` is
  missing; rejects series in another order, non-JSON answers and the bot check page). Fixture: the
  unmodified answer for Oct 2025 – Nov 2026.
- `prices` application: `getLimaInflation` (asks the last 3 months and the current one; latest
  month with a value; food index change against the month before, `calculated`; `unavailable`
  when the BCRP fails). Composition: its own cached client named `HarvestWatch/1.0`.
- `shared-infrastructure`: `createFetchHttpClient({ clientName })` sends it as User-Agent. The BCRP
  server appends a PHP notice to its JSON when the User-Agent has no "/" (Node sends "node").
- `shared-ui`: `KeyFigureTile` and `KeyFigureValue` moved from `el-nino` (now used by `prices`).
- `prices` presentation, exported in `index.ts`: `LimaInflationTile`. The dashboard shows it after
  the ocean tiles; the footer lists "BCRP".
- Real data, 2026-12-14: Nov 2026, 6,27 % over 12 months; food and beverages index 128,04 → 130,97,
  +2,3 % in the month (the canvas has the same values). Browser: 1280 px light, 375 px dark.

## Slice 3 — headline and foods at risk of rising (2026-12-14)

- Eyebrow "Panel nacional · Perú" and the canvas title "El Niño hoy: dónde llueve, qué se daña y qué
  sube de precio" (it states no figure, so it needs no data).
- `prices` application: `getNationalPriceRisks` asks SISAP for the 25 department regions
  (`DEPARTMENT_PRICE_REGION_CODES`, codes ending in `0000`) and keeps, for each key food, the
  variety and market of the region where the price per kg rose the most against the previous month.
  Rows sorted by that rise; regions that fail are skipped and counted ("entre N de 25 regiones");
  `unavailable` when none answers. Provenance `calculated`, observed on the earliest SISAP date.
- SISAP dropped most requests when asked 5 regions at a time (only 5 of 25 answered, 75 s); one at
  a time all 25 answer in about 15 s cold, then the 24 h cache serves them. **Known limit:** the
  first visit of the day waits those 15 s; streaming this block (loader promise + `<Await>`) is a
  possible next step.
- `prices` presentation: `NationalPriceRiskTable` (Alimento, Mercado, previous and current month per
  kg, Variación, Riesgo, source and risk rule, link "Ver todos los precios").
- Real data, 2026-12-14: Papa yungay Junín mayorista S/ 1,50 → 3,50 (+133 %, Muy alto; the same row
  as `/precios?region=120000`), Tomate Piura +86 %, Cebolla Piura +69 %, Plátano Piura +51 %, Limón
  Huánuco +30 % (Alto), Arroz Lambayeque +12 % (Vigilar).

## Slice 4 — "Mapa por región" (2026-12-14)

What the canvas shows, built with real data:

- **Cartogram**: 25 tiles (24 departments and Callao) on a 6-column grid, each at its approximate
  position, with the layout and abbreviations of the canvas
  (`presentation/region-tile-layout.ts`). Each tile is a button named in full for screen readers
  ("Piura: 173 mm de lluvia pronosticada en 7 días") and shows its abbreviation and value; the unit
  is hidden on phones to fit the tile.
- **Layers** (Base UI tabs): "Lluvia 7 días" = Open-Meteo 7-day forecast at the department capital
  (`weather.getDepartmentForecast`, kind `model`); "Cultivos dañados {year}" = hectares of cropland
  destroyed or affected in the latest INDECI dataset (`emergencies.getDepartmentEmergencies`, kind
  `calculated`). Scale steps from the canvas: rain < 5, 5–20, 20–50, 50–120, > 120 mm; cropland
  < 50, 50–500, 500–2 000, 2 000–5 000, > 5 000 ha. Each layer shows its legend and its source
  tag. A department with no INDECI record reads "sin emergencias registradas"; a missing forecast
  reads "Sin dato" ("—" on the tile, dashed muted tile).
- **Region summary**: rain today, rain over 7 days and today's temperature (forecast), emergencies,
  affected people and cropland damaged (INDECI), with both source tags, the INDECI period and a link
  "Ver ficha completa de {región}" to `/ficha-regional?region={code}`. It opens on the department
  with the most forecast rain (derived during render, not stored); picking a tile keeps local state in
  `RegionTileMap`, so only the map re-renders.
- **Table view**: "Ver los datos en tabla" lists the 25 departments with rain, emergencies and
  cropland.
- Not shown: "Principales productos" of the canvas. It needs the SIEA record (ADR 0019), still
  empty; the region profile shows "Qué produce" with "Fuente por integrar".
- Colours: tokens `scale-1`…`scale-5` with `on-scale-1`…`on-scale-5` for the text
  ([data visualization](../design-system/data-visualization.md), rule 4).

Real data, 2026-12-14: forecast checked against a direct Open-Meteo request (Tumbes 228,1 mm in 7
days, 3,9 mm today, 26–30 °C; Cusco 8,9 mm, 1,1 mm, 9–20 °C). Cropland: Cusco 11 754 ha, Puno
11 677 ha, Ucayali 7 862 ha, Tumbes 3 748 ha, Loreto and Callao 0 ha; Piura 388 emergencies,
39 173 affected, 1 640 ha, the same as its region profile. Seen in light and dark mode and at 375 px.

## Slice 5 — filters "Región" and "Fecha" (2026-12-14)

Developer decisions (2026-12-14):

- **"Fecha" changes only the rain** of the map and the region summary. Every other block keeps its
  own period and says it (Niño 1+2 weekly, ONI quarterly, inflation monthly, INDECI to its last
  date, SISAP monthly). Options: "Hoy (pronóstico)", "Próximos 7 días (pronóstico)" (default, the
  map as before) and "Últimos 30 días (estimación)". The last one is the ERA5 reanalysis (kind
  `model`), so the option says "estimación", not "observado".
- **"Región" focuses the Panel**: "Todo el Perú" (default) or one of the 25 departments. It selects
  the department on the map and its summary, and the "Alimentos con riesgo de alza" table shows,
  for each food, the variety and market that rose the most in that department.

Built:

- `application/read-dashboard-filters.ts`: `?region=` takes a department code `01`–`25` (UBIGEO),
  `?fecha=` takes `hoy`, `7-dias` or `30-dias`; anything else means the whole country and the
  7-day forecast. The route reads them and passes the department to
  `prices.getNationalPriceRisks({ departmentCode })`, which then asks SISAP only for
  `{department}0000` and returns `region` (`null` for the whole country).
- `DashboardFilterForm` (GET form, "Aplicar") under the heading, with the note "«Fecha» cambia la
  lluvia del mapa y del resumen. Los demás bloques indican su propio periodo."
- `RegionTileMap`: the rain tab, tiles, legend, source and table follow the period ("Lluvia hoy",
  "Lluvia 7 días", "Lluvia 30 días" with the ERA5 window, e.g. "del 8 nov al 7 dic 2026"). The
  same canvas scale (< 5, 5–20, 20–50, 50–120, > 120 mm) serves the three periods. The map is keyed
  by the chosen department, so a tile picked before is dropped when the filter changes.
- `RegionSummary`: with "Últimos 30 días" its second rain figure is "Lluvia 30 días", with the window
  and the ERA5 source tag.
- `NationalPriceRiskTable`: with a department, "Alimentos con riesgo de alza en {región}" and the link
  "Ver los precios de {región}" to `/precios?region={code}0000`.

Real data, 2026-12-14: ERA5 30-day rain Piura 340,5 mm and Cajamarca 585,9 mm (8 Nov–7 Dec), the
same as a direct Open-Meteo archive request; today's forecast in Chachapoyas 7,7 mm (46,1 mm in 7
days, 14–24 °C), the same as a direct forecast request; Piura price risks: tomato wholesale
S/ 85,17 → 160,67 per 22 kg box (3,87 → 7,30 per kg, +88,6 %) and red onion wholesale +70,8 %, the
same as the raw SISAP table.

## Últimas novedades (2026-12-15)

Rule: [ADR 0021](../adr/0021-latest-news-rule.md), chosen by the developer.

- Items (`NewsItem`, `shared/domain/value-objects/news-item.ts`), each built by its feature:
  - `el-nino`: `getRainRiskScenarioNews` — every SIGRID scenario dated on its first valid day, with
    Vigente, Próximo or Vencido against today and its document number. Official.
  - `prices`: `getLimaYearlyHighNews` — Amarilla, Canchán, Blanca and the bag lemon of the FrutiData
    Lima chart, dated on the first day of their highest daily price of the year. Calculated.
- `national-dashboard`: `selectLatestNews` keeps the items dated from 13 days before today onward
  (upcoming scenarios included), newest first, at most 8, and names the sources it could not read.
  `composition.server.ts` gives it today's date; the home route passes both sources.
- `LatestNewsList` after the region map: date, source (CENEPRED or MIDAGRI), a text tag (Vigente,
  Próximo, Vencido, Precio), the scenario as a link to its PDF with its validity and document, or
  the price sentence, and a source line per item. Empty: "Sin novedades en los últimos 14 días.";
  a failed source: "No pudimos leer … ; la lista puede estar incompleta."
- Real data (2026-12-15): scenarios 23800, 23796, 23801 Vigente (15–17 Dec), 23793 and 23794
  Vencido (12–14 Dec), papa amarilla S/ 5,43 and canchán S/ 5,95 (11 Dec), scenario 23765 (9–11
  Dec). Papa blanca S/ 3,68 (9 Dec) is the ninth item and is left out by the limit of 8.
