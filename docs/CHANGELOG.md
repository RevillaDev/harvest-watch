# Changelog

All notable changes to this project. Newest first.
Format: `## YYYY-MM-DD — <type>: <summary>` followed by the affected areas.
Types follow Conventional Commits: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.

## 2026-12-15 — docs: reject alerts and subscriptions (ADR 0018)

- Developer decision: no alerts or subscriptions for now, not even the feed per region.
- Docs: ADR 0018 Rejected with its outcome; inventory rows "Configurar alertas" and "Recibe
  alertas de Piura" Out of scope (new legend status); `features/national-dashboard.md` and
  `features/region-profile.md`.

## 2026-12-15 — feat: "Últimas novedades" on the Panel nacional

- `shared-domain`: `NewsItem` and `NewsSourceBlock`.
- `el-nino`: `getRainRiskScenarioNews`; `prices`: `getLimaYearlyHighNews`.
- `national-dashboard`: `selectLatestNews`, `composition.server.ts`, `LatestNewsList`; the home route
  passes both sources.
- Docs: ADR 0021 (rule chosen by the developer), `features/national-dashboard.md`, inventory row
  Built.

## 2026-12-15 — feat: Lima lemon chart and the Lima–Piura lemon rise

- `prices`: FrutiData port, adapter (`frutidata-lima-wholesale-price-repository.server.ts`), use
  case (`getLimaWholesalePrices`) and chart (`LimaWholesalePriceChart`) generalized over crops;
  lemon added. Only the Lima chart's points are validated as dates.
- `prices`: use case `getLemonRiseInLimaAndPiura` (SISAP) and `LemonRiseNote`; Precios shows the
  lemon chart beside the potato chart.
- Developer decision: a comparison without a conclusion instead of "Piura sube antes que Lima".
- Docs: `features/prices.md`, inventory row Different.

## 2026-12-15 — fix: Lima potato chart after a FrutiData date label change

- `prices`: `frutidata-crop-response.schema.ts` accepts a ` (n)` suffix after the date
  (`12/12/26 (1)`); the chart was showing its unavailable notice. New recorded fixture.
- Docs: `features/prices.md`.

## 2026-12-15 — feat: four-week change on the Niño 1+2 and Niño 3.4 tiles

- `el-nino`: `summarizeLatestWeek` returns `changeFromFourWeeksAgo`; `OceanAnomalyTile` shows
  "{±x,x} °C en 4 semanas (desde el {fecha})" (dashboard and El Niño hoy).
- Developer decision: a moving 4-week window instead of the canvas's "desde agosto".
- Docs: `features/el-nino.md`, inventory row Different.

## 2026-12-15 — feat: districts and provinces in the header search

- `region-profile`: use case `searchPlaces` over the INEI UBIGEO record; `formatPlaceName` moved to
  `application`.
- Route `buscar-lugares` (`app/routes/place-search.ts`, resource route) returns the matching places.
- `shared-ui`: `SiteSearch` loads them with a fetcher (`remoteSearchPath`, passed by `SiteHeader`,
  `AppShell` and `root.tsx`); label "Buscar región, distrito o alimento".
- Docs: `features/region-profile.md`, `design-system/overview.md`, inventory row Built.

## 2026-12-14 — feat: province and district selectors on the region profile

- `region-profile`: INEI UBIGEO 2022 record and its generator (`docs/research/generate_ubigeo_record.py`),
  `recorded-ubigeo-place-repository.server.ts`, use case `getRegionPlaces`, "Provincia" and
  "Distrito" in `RegionPickerForm`, breadcrumb and `formatPlaceName`; route `ficha-regional` reads
  `?provincia=` and `?distrito=`.
- `emergencies`: `getRegionEmergencies({ areaCode })` accepts a department, province or district
  code; `RegionEmergencyTiles` and `MostAffectedDistrictsTable` name the chosen area.
- `shared-ui`: `FilterSelect` can be disabled.
- Docs: ADR 0020, `features/region-profile.md`, `project/data-sources.md`, inventory row Built.

## 2026-12-14 — feat: Lima potato price chart from FrutiData

- `prices`: FrutiData adapter (`frutidata-lima-potato-wholesale-price-repository.server.ts`, schema,
  trimmed recorded fixture), port `LimaPotatoWholesalePriceRepository`, use case
  `getLimaPotatoPrices` (monthly averages of Amarilla, Canchán and Blanca, latest and highest daily
  price) and organism `LimaPotatoPriceChart` on Precios; route `precios` loads it.
- FrutiData publishes 12 Feb 2026 as `12/12/26`; that misplaced copy is dropped, not guessed.
- "Zonas afectadas: últimos 30 días" checked again: INDECI still has no file after 30 Jun 2026
  (`BD_2026_Semestre_II.csv` answers 404), so the decision of 2026-12-13 stands.
- Docs: `features/prices.md`, `project/data-sources.md`, inventory row Built.

## 2026-12-14 — feat: Panel filters "Región" and "Fecha"

- `national-dashboard`: `readDashboardFilters` (`?region=` department code, `?fecha=` hoy, 7-dias,
  30-dias), `DashboardFilterForm`, rain layer and summary by period in `RegionTileMap` and
  `RegionSummary`, the map opens on the chosen department; route `/` reads the filters.
- `prices`: `getNationalPriceRisks({ departmentCode })` reads one SISAP region when a department is
  chosen; `NationalPriceRiskTable` names it.
- Docs: `features/national-dashboard.md` (slice 5, developer decisions), inventory row Built.

## 2026-12-14 — feat: a food's prices across all regions

- `prices`: "Región: Todas" (`?region=todas`) shows one food in the 25 departments, largest rise
  first, with a link to each region and its CSV; without a food the page asks to choose one.
  Use cases `getFoodPricesAcrossRegions` and `getPricesPage`, organism
  `FoodPricesAcrossRegionsTable`, shared `read-regional-prices-in-batches.ts` (refactor of the
  national table). The CSV use case now reads `getPricesPage`; route `precios` loads it.
- Docs: `features/prices.md`, inventory rows Built.

## 2026-12-14 — fix: a busy SISAP no longer reads as "no prices"

- `prices`: only SISAP's exact no-data page means "no varieties"; any other page without the
  report is a failed read (unavailable notice, region not counted, not cached). It showed "SISAP
  no publica precios en esta región" for every food of Piura when SISAP was busy.
- Docs: `features/prices.md` (correction of the no-data rule, Apurímac note).

## 2026-12-14 — feat: daily temperature chart on the region profile

- `weather`: ERA5 temperature adapter (`open-meteo-daily-temperature-repository.server.ts`, recorded
  fixture), use case `getDepartmentTemperatures`, organism `DailyTemperatureChart` ("Temperatura
  día a día": highest and lowest, observed and forecast, table and sources), shared
  `chart-days.ts` helpers (refactor of `DailyRainfallChart`).
- `region-profile`: the page shows the chart after "Lluvia día a día"; route `ficha-regional`
  loads the temperatures.
- Docs: `features/weather.md`, inventory row Built.

## 2026-12-14 — feat: map of regions on the Panel nacional

- `national-dashboard`: "Mapa por región", a cartogram of the 25 departments with the layers
  "Lluvia 7 días" (Open-Meteo forecast) and "Cultivos dañados 2026" (INDECI), a summary of the
  picked region with a link to its profile, and a table view (`RegionTileMap`, `RegionSummary`,
  `region-tile-layout.ts`). Route `/` loads the forecast and the department emergencies.
- `emergencies`: use case `getDepartmentEmergencies` (damage of every department).
- `app/app.css`: sequential scale tokens `scale-1…5` and `on-scale-1…5`.
- Docs: `features/national-dashboard.md` (slice 4), `features/emergencies.md`, inventory row Built,
  `design-system/data-visualization.md`.

## 2026-12-14 — feat: rain against the 2020–2025 average

- Developer decision: the rain reference is the ERA5 average of the same dates in 2020–2025, shown
  as "promedio 2020–2025" (not "normal"); the 1991–2020 download was stopped.
- `weather`: record `rainfall-average-2020-2025.json` (25 departments × 366 days); labels of the
  dashboard tile, the region tiles, the region headline and the daily chart.
- `docs/research/generate_rainfall_normals.py`: `--first-year` / `--last-year`, one request per
  capital. Real values in `docs/features/weather.md`.

## 2026-12-14 — feat: header search of regions and foods

- `shared-ui`: `SiteSearch` (Base UI Autocomplete) in `SiteHeader`; `AppShell` takes `searchEntries`.
- `region-profile` and `prices` expose `REGION_SEARCH_ENTRIES` and `FOOD_SEARCH_ENTRIES`; `root.tsx`
  joins them. Districts are not searchable yet (no UBIGEO list source decided).

## 2026-12-14 — feat: rain day by day on the ficha regional

- `weather`: daily values in `getDepartmentRainfall`; `DailyRainfallChart` (observed, without data,
  today, forecast; legend, hover, table). `app.css`: rain tokens for light and dark.

## 2026-12-14 — feat: manual records for SIEA, fish, COEN and rivers

- `shared-ui`: `PendingSourceNotice` ("Fuente por integrar").
- `region-profile`: "Qué produce {región}" (SIEA). `prices`: "Pescado". `emergencies`: "Temporada de
  lluvias actual" (COEN) and "Ríos en alerta" (SENAMHI Phisis). All four records are empty and wait
  for the developer's transcription (ADR 0019).

## 2026-12-14 — docs: manual records for sources without an API

- ADR 0019 (Accepted, developer decision 7): JSON records for MIDAGRI SIEA production, fish prices,
  COEN season reports and SENAMHI Phisis river alerts, with their formats. Empty records show
  "Fuente por integrar".

## 2026-12-14 — docs: propose alerts and subscriptions

- ADR 0018 (Proposed): alerts per region start as a public feed with no personal data; email or
  WhatsApp come later in their own ADRs (Ley 29733 duties, provider, database).

## 2026-12-14 — feat: national headline and foods at risk of rising

- `national-dashboard`: eyebrow and canvas headline; table "Alimentos con riesgo de alza".
- `prices`: `getNationalPriceRisks` over the 25 SISAP departments, one request at a time (SISAP drops
  parallel requests); `NationalPriceRiskTable`. Details and real values in
  `docs/features/national-dashboard.md`.

## 2026-12-14 — feat: ficha regional, slice 1

- New feature `region-profile` (`docs/features/region-profile.md`), route `/ficha-regional`, menu
  entry "Ficha regional".
- `emergencies`: use case `getRegionEmergencies`, `RegionEmergencyTiles`, `MostAffectedDistrictsTable`.
- `weather`: `RegionWeatherTiles`, `ForecastStrip`. `prices` exposes `RegionalPriceTable`.
- Real data for Piura, 2026-12-14: rain 340 mm (8 nov – 7 dic), forecast 230 mm (14–20 dic),
  388 emergencies, 1 640 ha damaged, Paimas 5 480 affected people first.

## 2026-12-14 — feat: cenepred scenarios on zonas afectadas

- `emergencies`: "Zonas en riesgo por lluvias según CENEPRED" below the INDECI blocks (decision 4),
  from `el-nino` (`RainRiskScenariosSection`, `getRainRiskScenarios`, extracted in a refactor).
- Real data, 2026-12-14: two scenarios valid 12–14 dic, one upcoming 15–17 dic.

## 2026-12-14 — feat: rain and forecast from Open-Meteo

- New feature `weather` (`docs/features/weather.md`): ERA5 daily rain of the 25 department
  capitals, the last 30 days with data, the 7-day forecast, and the 1991–2020 normal from a record
  generated once by `docs/research/generate_rainfall_normals.py` (live computation hit Open-Meteo's
  600 calls a minute limit).
- National dashboard: key figure "Lluvia en {capital} · últimos 30 días". Footer adds
  "Open-Meteo (CC BY 4.0)". Commit scope `weather` added to commitlint.
- Correction: the body of commit `3ace8db` says Piura 354,5 mm; the 30 days to 7 dic 2026 are
  340,5 mm (354,5 mm is 1 nov – 7 dic).
- Real data, 2026-12-14: Piura 340,5 mm, Cajamarca 585,9 mm (8 nov – 7 dic, ERA5).

## 2026-12-14 — feat: price risk level

- `prices` slice 3: "Riesgo" column, risk chip on each summary card and "Riesgo de alza" in the CSV,
  from the variation against the previous month (Muy alto ≥ +50 %, Alto ≥ +20 %, Vigilar ≥ +5 %,
  Estable below). Domain `classifyPriceRisk`; `PriceRiskChip`.
- Real data, SISAP Lima 2026-12-14: papa +79,8 % Muy alto, limón +24,9 % Alto, tomate +6,4 %
  Vigilar, arroz +3,8 % Estable.
- Docs: `docs/features/prices.md`, inventory.

## 2026-12-14 — feat: product name, level labels, headlines and update date

- Developer decisions recorded in `docs/project/design-gap-inventory.md` (all 8 open decisions).
- Header and page titles say "Monitor El Niño Perú".
- ONI tile: NOAA strength category ("Muy fuerte" from +2,0 °C) with the rule under the source.
  Lima inflation tile: "Sobre / Dentro de / Bajo la meta del BCRP (1 % – 3 %)". Domain:
  `classifyOniStrength` (`el-nino`), `compareWithInflationTarget` (`prices`).
- Footer "Datos actualizados el … (hora de Lima)": the cached HTTP client keeps the real download
  time; each page loader returns the oldest download still in use (`shared-infrastructure`,
  `shared-lib/earliest-moment`, `root.tsx` reads it with `useMatches`).
- `PageHeading` (`shared-ui`): section line and headline. "El Niño hoy" states the Niño 1+2
  anomaly; "Precios" names the food with the largest rise; "Zonas afectadas" uses the canvas title.
- Real data, 2026-12-14: ONI +2,73 "Muy fuerte"; inflation 6,27 % "Sobre la meta"; "El mar frente
  al Perú está 6,4 °C más caliente de lo normal"; "Papa sube 79,8 % en Lima frente a noviembre".

## 2026-12-14 — feat: lima inflation on the national dashboard

- `national-dashboard` slice 2: tile "Inflación Lima · 12 meses" from the BCRP API (`PN01273PM`
  and `PN39445PM`), with the food and beverages change of the month, cached 24 h.
- `prices`: BCRP adapter, `getLimaInflation`, `LimaInflationTile` in its public API.
- `shared-infrastructure`: the fetch client can send a client name (`HarvestWatch/1.0` for the
  BCRP, whose API breaks its JSON with User-Agents without "/"). `shared-ui`: `KeyFigureTile`.
- Footer sources add "BCRP".
- Real data, 2026-12-14: Nov 2026, 6,27 %; food and beverages +2,3 % in the month.
- Docs: `docs/features/national-dashboard.md` (also marks slice 1 done), data sources, inventory.

## 2026-12-14 — feat: national dashboard with the ocean key figures

- `national-dashboard` slice 1 on `/` (replaces "Esta pantalla está en construcción"): Niño 1+2
  weekly anomaly and the ONI of the latest season against the two strongest past El Niño peaks,
  with a link to "El Niño hoy". No level chips until there is a rule.
- `el-nino`: `getLatestOceanicNinoIndex`, `getOceanKeyFigures` and `OceanKeyFigureTiles` in its
  public API; key figure tiles and ONI season months moved to their own files.
- Real data, 2026-12-14: Niño 1+2 +6,4 °C; ONI SON 2026 +2,73, above 1997-98 (+2,37) and 2014-16
  (+2,59). Browser: 1280 px light, 375 px dark.
- Docs: `docs/features/national-dashboard.md`, feature index, inventory.

## 2026-12-14 — feat: largest price rise of each food

- `prices`: cards "Mayor alza del mes por alimento" above the table: for each food, the variety and
  market whose price per kg rose the most against the previous month (`findLargestPriceRises`).
  They follow the "Alimento" and "Precio" filters.
- Fix: the price table no longer widens the page on phones (hidden labels escaped its scroll box).
- Real data, 2026-12-14: Lima, papa única mayorista S/ 4,71 (+80 %); Piura minorista, tomate
  S/ 8,48 (+81 %). Browser: 1280 px light, 375 px dark.
- Docs: `docs/features/prices.md`, feature index, inventory.

## 2026-12-14 — feat: affected zones over 2003–2025

- `emergencies` slice 3: "Periodo" filter (`?periodo=`) with INDECI's `BD_2003-2025_EMERGENCIAS.csv`
  next to the semester file; emergencies per year over several years; Helada says that INDECI
  groups frost under "Bajas temperaturas" before 2026 instead of showing figures; CSV per period.
- Hazard types map to both INDECI catalogues; department names get their accents; sums keep five
  decimals; each downloaded file is parsed once.
- Real data, 2026-12-14: 142 139 emergencies, 3 595 deaths, 2 463 550 homeless, 4 222 046,7 ha;
  Puno first with 818 017 ha. Browser: 1280 px dark, 375 px light.
- Docs: `docs/features/emergencies.md` (built, slice 3), feature index, inventory.

## 2026-12-13 — feat: affected zones filters, districts and CSV

- `emergencies` slice 2: "Tipo de peligro" filter (`?peligro=`, strict groups), districts of a
  region (`?region=`), `/zonas-afectadas.csv` with every region or district.
- `shared-application`: `writeCsvDocument`. `shared-ui`: `FilterSelect`, `CsvDownloadLink`. Prices
  now uses all three; its screen and CSV are unchanged (checked 2026-12-14: Piura, limón mayorista
  S/ 2,00 / 2,02 / 2,50, +24 %).
- Real data, 2026-12-13: Inundación 303 emergencies and 13 217 ha; 9 Cusco districts with floods.
- Docs: slice 2 decisions and the 2003–2025 file in `docs/features/emergencies.md`; inventory.

## 2026-12-13 — feat: affected zones screen with INDECI open data

- New feature `emergencies`, slice 1: route `/zonas-afectadas` ("Zonas afectadas" in the menu) with
  key figures, emergencies per month and per hazard, and damage in the 12 regions with most
  cropland damaged, read from INDECI's `BD_2026_Semestre_I.csv` (cached 24 h).
- `shared-infrastructure`: `HttpClient.getText` takes a `fallbackCharset` for sources that declare
  none (INDECI sends Latin-1 as `application/octet-stream`).
- `shared-lib`: `formatGroupedDecimal` separates thousands with a non-breaking space.
- `.gitattributes`: files under `__fixtures__/` are kept byte for byte.
- Real data, 2026-12-13: 9 352 emergencies (1 ene – 30 jun 2026), 62 433 ha, 59 987 homeless, 94
  deaths; Cusco first with 11 754 ha. They match the file and the canvas, except the canvas's rain
  column (Cusco 479; the file has 446 "LLUVIAS INTENSAS"). Browser: 1280 px light, 375 px dark.
- Docs: `docs/features/emergencies.md`, feature index, data sources, inventory.

## 2026-12-13 — feat: price filters and CSV download

- `prices` slice 2: filters "Alimento" and "Precio" (`?alimento=`, `?precio=`) applied after the
  SISAP fetch; `PriceFilterForm` replaces `RegionPicker`; "Descargar CSV" links to the new resource
  route `/precios.csv` (`getPricesCsv`).
- Real data, 2026-12-13: Piura + limón + mayorista shows only "Limon sutil bolsa" S/ 2,00 / 2,02 /
  2,50 per kg (+23,72 %); the CSV of that selection has the same figures and Junín's CSV has 28 rows
  (papa canchán mayorista 1.17 / 1.51 / 3.10, +105.30), as SISAP. Browser: 1280 px light, 375 px
  dark; the table scrolls inside its box.
- Docs: slice 2 decisions and what was built in `docs/features/prices.md`; inventory updated.

## 2026-12-13 — feat: El Niño hoy laid out as the design

- `el-nino`: `getEnfenStatus` gives `currentMagnitude` and `expectedEnd`. New `ElNinoKeyFigures`
  (ENFEN status, Niño 1+2, Niño 3.4, "Duración prevista") and `EnfenForecastTimeline` beside the
  weekly chart; `EnfenStatusCard` and `LatestOceanAnomalyCards` removed.
- `app.css`: `--status-critical` tokens (already documented) for the magnitude chips.
- Real data, 2026-12-13: Niño 1+2 +6,4 °C (+0,5), Niño 3.4 +3,5 °C (+0,1), week of 2 dic 2026, as
  NOAA. The ENFEN tile says no communiqué is recorded; the duration tile and the timeline stay
  hidden until the developer transcribes one, so they were checked only with tests. Browser:
  1280 px light, 375 px dark (no horizontal scroll); critical tokens match the design system in
  both schemes.

## 2026-12-13 — feat: shared shell closer to the design

- `shared-ui`: solid cards get `shadow-xs` (canvas `--shadow`); the footer lists the sources the app
  reads today (`AppShell` `dataSources`, set in `root.tsx`).
- `el-nino`: the ENFEN banner adds the current magnitude and until when, and the next communiqué
  date (`findCurrentMagnitude`).
- Inventory updated: eyebrow line and "Datos actualizados" moved to developer decisions, with the
  reason.
- Checked in the browser at 1280 px light and 375 px dark. The banner is hidden while the ENFEN
  record is empty, so it was checked only with tests.

## 2026-12-13 — docs: design gap inventory

- `docs/project/design-gap-inventory.md`: every block of the 5 canvas screens and the shared shell,
  compared with `main` (`6870abb`), marked built, planned, proposed, decision or different on
  purpose; the decisions needed and a suggested order.
- Linked from `docs/features/README.md`, `el-nino.md`, `prices.md` and the design-system overview.

## 2026-12-13 — feat: prices screen for one region

- `prices`: domain, `getRegionalPrices`, `getPricesScreen`, SISAP adapter and HTML mapper, UI
  (`RegionPicker`, `PriceVariation`, `RegionalPriceTable`, `PricesPage`), route `/precios` and menu
  item.
- `shared-domain`: `CalendarMonth` with `monthOf` and `addMonths`. `shared-infrastructure`: text
  decoded with the declared charset. `shared/lib`: `formatMonthName`.
- Real data, 2026-12-13: Junín papa canchán wholesale S/ 1,17 → 1,51 → 3,10 per kg (+105 %); Piura
  limón wholesale S/ 100,00 / 100,83 / 124,75 per 50 kg bag → S/ 2,00 / 2,02 / 2,50 per kg
  (+23,7 %); Piura arroz extra retail S/ 4,95 and cebolla roja retail S/ 7,40, as in SISAP.
  Checked in the browser at 1280 px light and 375 px dark; the region picker moves to
  `?region=120000`.

## 2026-12-13 — docs: prices feature and slice 1

- `docs/features/prices.md`: purpose, slices, developer decisions (one region, variation against the
  previous month, S/ per kg, six key foods) and the SISAP source access checked on 2026-12-13.
- `docs/features/README.md`: el-nino slices 1–3 done; prices slice 1 in progress.

## 2026-12-13 — feat: zones at risk from rain on el niño hoy

- `el-nino`: `RainRiskScenario` entity, `RainRiskScenarioRepository` port, `getRainRiskScenarios`
  use case, `createSigridRainRiskScenarioRepository` (Zod, skips invalid rows), recorded SIGRID
  fixture, `RainRiskScenariosCard`; `getElNinoToday` adds the `rainRiskScenarios` block, shown
  second on `/el-nino`. The cache constant is renamed `SOURCE_FILES_TIME_TO_LIVE_IN_MILLISECONDS`.
- `.prettierignore`: recorded `__fixtures__/` stay byte for byte.
- Real data, 2026-12-13: the adapter read 861 valid scenarios of 869 from SIGRID; valid today 1158
  "Costa norte y sierra norte y centro" and 1159 "Costa centro y sur" (12–14 dic 2026), upcoming
  1160 "Costa y sierra norte y centro" (15–17 dic 2026), observed 15 dic 2026; same as the source.
  Checked in the browser (desktop light, 375 px dark); PDF links point to documents 23793, 23794
  and 23796.

## 2026-12-13 — docs: slice 3 uses cenepred risk scenarios

- `docs/features/el-nino.md`: slice 2 marked done; slice 3 is the CENEPRED SIGRID rain risk
  scenarios (developer decision), with the source access checked on 2026-12-13 and the decisions.

## 2026-12-13 — feat: enfen alert banner on every screen

- `el-nino`: `getEnfenAlertNotice` use case and `EnfenAlertBanner`, exported from `index.ts`;
  `composition.server.ts` exposes `getEnfenAlertNotice`. Status chip styles shared with
  `EnfenStatusCard` in `enfen-alert-status-presentation.ts`.
- `app/root.tsx`: `loader` reads the notice and renders the banner in the `AppShell` notice slot.
- Checked on the dev server with a local sample record (never committed): banner on `/` (desktop,
  light) and `/el-nino` (375 px, dark); an invalid record shows no banner and both screens answer
  200, with the card notice on `/el-nino`; the committed empty record shows no banner.

## 2026-12-13 — docs: root layout may read feature public apis

- ADR 0017 (Accepted): `app/root.tsx` may import feature `index.ts` and `composition.server.ts`, like
  route modules, to show cross-screen notices such as the ENFEN alert.
- `eslint.config.ts` (boundaries for `app-shell`) and `CLAUDE.md` §4.2 updated.

## 2026-12-13 — feat: official enfen status on el niño hoy

- `el-nino`: `EnfenCommunique` entity, `EnfenCommuniqueRepository` port, `getEnfenStatus` use case,
  `createRecordedEnfenCommuniqueRepository` (Zod), empty `records/enfen-communiques.json`,
  `EnfenStatusCard`; `getElNinoToday` adds the `enfenStatus` block, shown first on `/el-nino`.
- `app/app.css`: status tokens (serious, warning, good) from the design system.
- Checked in the browser (desktop light, 375 px dark): with the empty record the card says no
  communiqué is recorded; with a local sample record (never committed) the chip, outlook, outdated
  notice, PDF link, source and transcription date render as expected. No real communiqué is recorded
  yet: the developer transcribes it from the PDF (ADR 0016).

## 2026-12-13 — docs: manual record of enfen communiqués

- ADR 0016 (Accepted): the official ENFEN status comes from a JSON record transcribed by the
  developer from each official PDF, validated with Zod and always linked to the PDF.
- `docs/features/el-nino.md`: record format and allowed values.

## 2026-12-13 — feat: el niño hoy keeps working when noaa does not answer

- `getElNinoToday` use case: three reads at once; a failed one becomes an `unavailable` block.
- `UnavailableDataNotice` molecule; `ElNinoTodayPage` shows it in place of the failed block.
- `/el-nino` loader calls only `getElNinoToday()`.
- Real-data check: with the real weekly file and the ONI download forced to fail (503), the page
  rendered the cards (+6,4 °C) and the 2026 chart, and the notice in "Picos de El Niño según el ONI".
  With NOAA answering, the browser shows the three blocks and no notice.

## 2026-12-13 — feat: 6-hour server cache for noaa files

- ADR 0015 (Accepted): in-memory cache of source files in the server process.
- `app/shared/infrastructure/http/cached-http-client.ts`: `createCachedHttpClient` wraps an
  `HttpClient`; keeps each URL's text for a time to live, shares concurrent downloads and does not
  keep failures.
- `el-nino` composition sends NOAA downloads through it with a 6-hour time to live.
- Real-data check: two runs of the three `/el-nino` use cases downloaded `wksst9120.for` and
  `oni.ascii.txt` once each; the second run took 49 ms (first 1 872 ms) with the same figures.

## 2026-12-13 — feat: el niño peak bars from the oni

- `ElNinoPeakBars` organism and `short-month-names.ts` (shared by the chart and the bars).
- `/el-nino` loader adds the 4 strongest past events and the ongoing one (`composition.server.ts`
  wires the NOAA ONI adapter). Decision: the comparison uses the ONI, not the RONI.
- Real-data check in the browser (desktop light, 375 px dark): peaks +2,1 (DJF 1983), +2,4 (NDJ 1997),
  +2,6 (NDJ 2015), +2,0 (NDJ 2023) and +2,7 (SON 2026, ongoing) match NOAA's ONI table.

## 2026-12-13 — feat: explore chart weeks with keyboard and pointer

- `WeeklyAnomalyChart`: `role="slider"` week explorer with crosshair, dots and tooltip; arrows,
  Home and End; nearest week to the pointer or touch.
- Real-data check in the browser (desktop light, 375 px dark): hover on 1 jul 2026 shows +3,3 / +1,7
  and End + 2× ← shows 18 nov 2026 +5,7 / +3,3, as in the live NOAA file.

## 2026-12-13 — docs: agent creates branches and commits each step

- `CLAUDE.md` §3, §9, §12.2, §12.3, §14: the agent creates the branch a task needs and commits each
  TDD step with a Conventional Commits message (no `Co-Authored-By` or other trailers). It never
  pushes, merges, rebases, amends, tags or opens pull requests; the developer pushes and opens the
  PRs. The agent stops only for the developer's decisions, unclear failures or a branch ready for PR.

## 2026-12-13 — feat: weekly ocean anomaly chart on el niño hoy

- `WeeklyAnomalyChart` organism (SVG, legend, direct end labels, 0 °C reference, table view,
  source and period) and `nino-region-labels.ts` shared by the cards and the chart.
- `app/app.css`: `--chart-1..3` now hold the validated blue, orange and aqua of
  `data-visualization.md` in both themes (they were still shadcn grays).
- `/el-nino` loader also returns the current year's weekly series.
- Decision: no +3.0 °C reference line (ENFEN thresholds apply to the 3-month ICEN, not weekly data).
- Real-data check in the browser (light, dark, 375 px): 48 weeks of 2026, rows 7 ene (−0,6 / −0,7),
  27 may (+2,2 / +1,0) and 2 dic (+6,4 / +3,5) match the live NOAA file.

## 2026-12-13 — feat: el niño hoy screen with latest ocean anomaly cards

- Route `/el-nino` (`app/routes/el-nino.tsx`) and header section "El Niño hoy".
- `el-nino` feature: `composition.server.ts` (NOAA weekly adapter, fetch client, Peru clock),
  public `index.ts`, `ElNinoTodayPage` and `LatestOceanAnomalyCards`.
- Real-data check in the browser (light, dark, 375 px): Niño 1+2 `+6,4 °C`, `+0,5`; Niño 3.4
  `+3,5 °C`, `+0,1`; week of 2 dic 2026; `Fuente: NOAA CPC · 2 dic 2026 · Dato oficial`.

## 2026-12-13 — feat: spanish number and date formats and source tag

- `app/shared/lib/format-decimal.ts`, `format-date.ts`: es-PE formats without `Intl` (same text on
  server and browser): `+6,4`, `−0,6`, `0,0`; `2 dic 2026`, `2 set 1981`.
- `SourceTag` molecule: source, date and data kind in words on every figure.
- Real-data check: latest NOAA week rendered as `+6,4 °C · cambio +0,5 · semana del 2 dic 2026`
  and `Fuente: NOAA CPC · 2 dic 2026 · Dato oficial`; January 2026 negatives as `−0,6`, `−0,7`.

## 2026-12-13 — fix: el niño events compare the rounded oni with the threshold

- `findElNinoEvents` rounds the ONI to 0.1 °C before comparing it with +0.5 °C, as NOAA's episode
  table does; AMJ 2023 and MAM 2026 (+0.46) now start their events. Peak keeps two decimals.
- Real-data check: the 246 warm seasons found in the live NOAA file match the red cells of NOAA's
  ONI table one by one; strongest events 1982-83, 1997-98, 2014-16, 2023-24 and 2026 (ongoing).

## 2026-12-13 — feat: noaa adapters, http client, peru clock and provenance dates

- `DataProvenance`: `referenceDate` renamed `observedAt`; `retrievedAt` added (day the source was
  read). Staleness is measured from `observedAt`. ADR 0004 note added.
- `Clock` port (`app/shared/domain/ports/clock.ts`) and `createSystemClock` (today in Peru time).
- `HttpClient` port with `createFetchHttpClient` (native `fetch`, timeout, `HttpRequestError`);
  `InvalidSourcePayloadError` for payloads that fail validation.
- `el-nino` infrastructure: NOAA weekly SST and ONI adapters, text readers with Zod row schemas,
  full NOAA files recorded as fixtures; tests with MSW (`onUnhandledFrame: "error"`, MSW 3 name).
- Real-data check: weekly file 4 724 readings, latest 2026-12-02 (Niño 1+2 +6.4 °C, +0.5 in a week;
  Niño 3.4 +3.5 °C, +0.1); ONI 922 seasons, SON 2026 +2.73. Mismatch found: NOAA's episode table
  uses the ONI rounded to 0.1 °C, so events start one season earlier than `findElNinoEvents` says
  (next red test). NOAA now uses RONI as the official index (NWS PNS 26-05), noted as open question.

## 2026-12-13 — docs: verify built work with real data

- `CLAUDE.md` §9.1 (new) and §14: after every green step the agent runs what was built against the
  real source or in the browser (light, dark, phone width), compares with the expected result and
  reports it in the hand-off; a mismatch becomes a new red test.

## 2026-12-13 — feat: el niño use cases for ocean anomalies and events

- Ports in `app/features/el-nino/domain/ports`: `WeeklySeaSurfaceAnomalyRepository`,
  `OceanicNinoIndexRepository`; each returns its data with its provenance.
- Use cases in `app/features/el-nino/application/use-cases`, built with `make…` factories that
  receive the ports:
  - `getLatestOceanAnomalies` — latest week of Niño 1+2 and Niño 3.4, provenance, stale after 14 days;
  - `getWeeklyOceanAnomalySeries` — one chronological series per region for a year;
  - `getStrongestElNinoEvents` — strongest past events by peak ONI plus the ongoing one, oldest first,
    labelled `calculated`.

## 2026-12-13 — feat: el niño domain for weekly anomaly and events

- `app/features/el-nino/domain`: `NinoRegion` (`nino-1-2`, `nino-3-4`), `WeeklySeaSurfaceAnomaly`,
  `OceanicNinoIndexSeason` (12 overlapping seasons, `DJF` … `NDJ`).
- `summarizeLatestWeek`: latest weekly anomaly of a region and its change from the previous week,
  rounded to 0.1 °C; no change when that week is missing.
- `findElNinoEvents`: NOAA definition (ONI ≥ +0.5 °C for at least five consecutive seasons), with
  first, last and peak season, and whether the event reaches the latest season (ongoing).

## 2026-12-13 — feat: calendar date and data provenance value objects

- `app/shared/domain/value-objects/calendar-date.ts`: day without time zone (`YYYY-MM-DD`),
  rejects impossible days, counts days between dates, formats back to ISO.
- `app/shared/domain/value-objects/data-provenance.ts`: source, reference date and kind
  (`official`, `model`, `calculated`) of every figure; rejects an empty source; tells whether data
  is stale for a maximum age, with today passed in (no clock in the domain).
- `docs/features/el-nino.md` added (slice 1: NOAA CPC weekly anomaly and ONI).

## 2026-12-13 — feat: app shell with section navigation

- `AppShell` template, `SiteHeader` and `SiteFooter` organisms in `app/shared/ui`, with tests
  (`createRoutesStub`): product name links home, "Secciones" navigation marks the current page,
  optional `notice` slot above the content.
- `app/root.tsx`: wraps every route in `AppShell`, `lang="es-PE"`, error messages in Spanish.
- `app/app.css` (ADR 0014): `dark` variant and dark tokens follow `prefers-color-scheme`;
  `color-scheme: light dark`; template `html, body` background rule removed; `--page` token added.
- Home route shows the "Panel nacional" placeholder; template welcome screen (`app/welcome/`) and its
  lint ignore removed. Logo added as `public/logo.svg`.
- `docs/design-system/overview.md`: component inventory split into built and planned.

## 2026-12-13 — docs: light and dark theme tokens

- ADR 0014 proposed: UI chrome on shadcn `neutral`, plus Harvest Watch tokens (`--page`, `--status-*`,
  `--alert-*`, `--highlight-*`) in light and dark. The theme follows the system preference
  (`prefers-color-scheme`), with no toggle; the template `html, body` background rule will be removed
  from `app/app.css` when the tokens are added.
- `docs/design-system/overview.md`: replaced the original custom palette with light/dark token tables.
- `docs/design-system/data-visualization.md`: dark-mode categorical, sequential and rain-chart steps,
  validated against the dark card surface.
- Reference canvas redesigned on shadcn/Geist with a dark version of the 5 screens (not in the repo).

## 2026-12-13 — chore: enforce LF line endings

- Added `.gitattributes` (`* text=auto eol=lf`, binary types listed) so every clone checks files out
  with LF, matching Prettier's `endOfLine: "lf"`, whatever the developer's `core.autocrlf` is.
- Converted the remaining CRLF working copies (`.gitignore`, `docs/research/*`) to LF; no content change.

## 2026-12-13 — style: geist font, shadcn file names and prettier formatting

- Geist is the only font family (ADR 0013): removed the Inter Google Fonts links from `app/root.tsx`
  and the Inter `@theme` block from `app/app.css`; design-system tokens updated.
- CLAUDE.md §8: files generated by the shadcn CLI keep their lowercase names (ADR 0013).
- ADR 0003 open questions resolved by ADR 0013.
- Whole project formatted with Prettier (`pnpm format`), no behavior change.

## 2026-12-13 — build: resolve `~/` imports in architecture lint rules

- `eslint-import-resolver-typescript` installed by the developer; `eslint.config.ts` uses it so
  `eslint-plugin-boundaries` checks imports written with the `~/` alias.
- ADR 0012 accepted; ADR 0008 note updated.

## 2026-12-13 — build: install accepted ADR dependencies and tooling configuration

- Dependencies installed by the developer for ADRs 0003, 0004, 0005, 0006, 0007, 0008, 0009 and 0011.
- shadcn/ui initialised (`base-nova`, Base UI, neutral, lucide); generated files moved to
  `app/shared/ui/atoms/button.tsx` and `app/shared/lib/utils.ts`; `components.json` aliases point to `shared/`.
- Added `vitest.config.ts`, `vitest.setup.ts`, `eslint.config.ts` (typescript-eslint, react-hooks,
  architecture boundaries), `prettier.config.ts`, `.prettierignore`, `commitlint.config.ts`, `lefthook.yml`.
- Added scripts `test`, `test:run`, `coverage`, `lint`, `format`, `format:check`, `prepare`; ignored `/coverage/`.
- ADRs 0003–0006, 0008, 0009 and 0011 accepted; 0007 installed but not enabled (spike pending);
  ADR 0012 proposed (TypeScript import resolver so boundary rules check `~/` imports).
- `CLAUDE.md` §2, §7, §9, §12, §13 and §14 updated to the installed stack and commands.

## 2026-12-13 — docs: git branching strategy and conventional commits

- `CLAUDE.md` §12: branch model (`main` only, no `develop`; `feature/*` from `main`; `release/x.y`
  from `main`; `bugfix/*` and `hotfix/*` from `release/x.y`), agent branch rules and Conventional Commits.
- ADR 0010 accepted (branching strategy and Conventional Commits).
- ADR 0011 proposed (commitlint + lefthook to validate messages and branch names).
- Added `docs/project/git-workflow.md`.

## 2026-12-13 — docs: project guidelines and documentation structure

- Added `CLAUDE.md` with the mandatory working rules (architecture, TDD, no agent commits,
  dependency policy, styling, naming, rendering performance, documentation).
- Created `docs/` with: project overview, data sources, architecture overview, design system,
  data-visualization rules, ADR template and ADRs 0001–0009.
- ADR 0001 and 0002 accepted (developer requirements). ADRs 0003–0009 proposed, pending developer approval.
- Moved the El Niño research and the source-validation script to `docs/research/`.
- No application code or dependencies changed.
