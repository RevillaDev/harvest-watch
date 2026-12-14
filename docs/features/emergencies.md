# Feature: `emergencies` — affected zones

Folder: `app/features/emergencies/` · Route: `/zonas-afectadas` · Screen: "Zonas afectadas" (screen 3
of the reference canvas).

## Purpose

Answer: **where have emergencies hit this year, and how much cropland was lost?** Slice 1 shows the
emergencies INDECI publishes as open data for the current semester file: national totals, the
emergencies per month, the main hazards and the damage per region.

Differences with the reference canvas: [design gap inventory](../project/design-gap-inventory.md).

## Slices

| Slice | Content                                                                                                              | Sources          | Status      |
| ----- | -------------------------------------------------------------------------------------------------------------------- | ---------------- | ----------- |
| 1     | Totals (emergencies, crop hectares damaged, homeless people, deaths), lag notice, per month, hazards, top 12 regions | INDECI open data | Done        |
| 2     | Filter "Tipo de peligro", districts of a region, CSV                                                                 | INDECI open data | Done        |
| 3     | Filter "Periodo" with the 2003–2025 file                                                                             | INDECI open data | Done        |
| Later | CENEPRED scenarios on this screen (decision 4), current season (COEN PDFs), rivers (SENAMHI Phisis)                  | —                | Not started |

## Source access (2026-12-13)

`GET https://www.datosabiertos.gob.pe/sites/default/files/BD_2026_Semestre_I.csv` (1.7 MB,
`Last-Modified: 30 Oct 2026`).

- `Content-Type: application/octet-stream` with no charset; the text is **ISO-8859-1** ("AÑO",
  "ÁNCASH"), CRLF line ends, `;` separator, no quotes.
- 49 columns. Used here: `FECHA DE EMERGENCIA` (`MM/DD/YY`), `DEP` (department in capitals; Lima is
  split into "LIMA METROPOLITANA" and "LIMA PROVINCIAS", Callao apart: 26 values), `PELIGRO`,
  `FALLECIDOS`, `DAMNIFICADOS`, `AFECTADOS`, `HAS CULTIVO DESTRUIDO`, `HAS CULTIVO AFECTADO`,
  `CARRETERA DESTRUIDA KM`, `CARRETERA AFECTADA KM`. People are integers; hectares and kilometres
  use a dot decimal.
- Checked 2026-12-13: 9 352 rows, 1 Jan – 30 Jun 2026; 94 deaths, 59 987 homeless, 570 312
  affected; 12 515.03 ha destroyed + 49 918.42 ha affected = 62 433 ha; "LLUVIAS INTENSAS" 5 510;
  March 2 629 (the busiest month). The canvas used the same figures.
- The file is published per semester and lags: the newest data is 30 Jun 2026. The second-semester
  file (`BD_2026_Semestre_II.csv`) is not published yet; the URL lives in `composition.server.ts`
  and changes when it is.
- One download a day through the server cache (24 h).

## Decisions

- Totals, months, hazards and regions are sums of INDECI's records made by Harvest Watch: data
  kind `calculated`, source "INDECI, datos abiertos".
- "Hectáreas dañadas" = destroyed + affected, as the canvas. "Vías dañadas" = road km destroyed +
  affected.
- Lima Metropolitana and Lima Provincias stay apart, as INDECI publishes them.
- The screen always says until which day the data goes, since the current season is not in it.
- The column "Por lluvias intensas" counts only rows whose `PELIGRO` is "LLUVIAS INTENSAS" (Cusco
  446). The canvas shows 479 for Cusco under "Por lluvias"; no grouping of the file's hazards gives
  that figure, so it is not copied.
- A row that does not parse rejects the whole file: a partial sum would be a wrong total.
- Hectares and kilometres are added in thousandths (the file has values such as 1.066 km), then
  rounded only for display: hectares to whole numbers, kilometres to one decimal.

## Slice 2 decisions (2026-12-13, developer)

- Only the January–June 2026 file. "Últimos 30 días" is not offered: INDECI's data stops at
  30 Jun 2026, so it would always be empty. The 2003–2025 history is slice 3.
- "Tipo de peligro" (`?peligro=`) uses the canvas options with **strict groups**:
  `lluvias-intensas`, `huaico`, `deslizamiento`, `sequia` and `helada` are exactly one INDECI type
  ("LLUVIAS INTENSAS", "HUAICO", "DESLIZAMIENTO", "SEQUÍA", "HELADA"); `inundacion` is every INDECI
  type that starts with "INUNDACIÓN" (5 types, 303 emergencies in 2026-I). Close types ("DÉFICIT
  HÍDRICO", "DESCENSO DE TEMPERATURA", "FRIAJE") count only under "Todos". When an option covers
  several INDECI types, the screen lists them. An unknown value means "Todos".
- The hazard filter changes the key figures, months, hazards and regions. The period and the lag
  notice always come from the whole file.
- "Región" (`?region=`, a slug of the department name such as `cusco` or `lima-metropolitana`)
  shows the districts of that region: the 15 with most cropland damaged. Region names in the table
  link to it, and the filter form has a "Ver distritos de" select. The national figures do not
  change with it. An unknown value shows no districts.
- "Descargar CSV" (`/zonas-afectadas.csv`, same parameters) gives **every** region, or every
  district of the selected region, not only the rows on screen. It follows the prices CSV format
  (BOM, CRLF, comma, dot decimals) and ends with source, consulted date and data kind.

### The 2003–2025 file, for slice 3 (checked 2026-12-13)

`BD_2003-2025_EMERGENCIAS.csv`: 27 040 446 bytes, `Last-Modified: 26 Aug 2026`, Latin-1, CRLF, `;`,
49 columns, 142 139 rows, 2003–2025. It is not the same format as the semester file:

- Other column names (`FECHA  DE LA EMER` with two spaces, `DPTO.`, `PROV.`, `DIST.`,
  `COD. DISTRITO`, `CARRETERA DESTRUIDA KM ` with a trailing space).
- Dates in two orders: `DD/MM/YYYY` for 2003–2024 and `MM/DD/YY` for 2025; the `AÑO` and `MES`
  columns agree with that reading.
- Department names without accents ("ANCASH", "APURIMAC").
- 22 broad hazard categories ("LLUVIA INTENSA", "INUNDACION", "HUAYCO", "SEQUIA", "BAJAS
  TEMPERATURAS", "zOTROS"…), so the two files need a mapping before one filter can serve both.
- Empty cells in the school columns, which this screen does not use.

## Slice 3 decisions (2026-12-14, developer)

- "Periodo" (`?periodo=`) offers the semester file (default, "Ene–jun 2026") and "2003–2025". The
  labels and file URLs live together in `composition.server.ts`, so a new semester file changes both.
  The 2003–2025 file is only downloaded when that period is chosen.
- The two files use two INDECI hazard catalogues. In 2003–2025 each canvas option is one broad
  category: "LLUVIA INTENSA", "INUNDACION", "HUAYCO", "DESLIZAMIENTO", "SEQUIA". **Helada has no
  figures over 2003–2025**: that file has no "HELADA"; INDECI groups frost with friaje, snowfall and
  temperature drops under "BAJAS TEMPERATURAS". The screen says so instead of showing numbers.
- "Por lluvias intensas" counts "LLUVIA INTENSA" in 2003–2025.
- Over 2003–2025 the chart counts emergencies **per year** (23 bars); a period inside one year keeps
  the bars per month.
- Department names of the history file have no accents ("ANCASH"); they are shown with the same
  names as the semester file ("Áncash"). Province and district names stay as INDECI publishes them.
- Dates: `DD/MM/YYYY` (2003–2024) and `MM/DD/YY` (2025) are read by their format; a row whose date
  disagrees with its `AÑO` and `MES` rejects the file (none did on 2026-12-14).
- The adapter parses the 142 139 rows once per downloaded file, not on every request.

### Checked on 2026-12-14

All 142 139 rows: every date agrees with `AÑO` and `MES` in its format, every `COD. DISTRITO` has 6
digits, every figure used parses. Totals: 3 595 deaths, 2 463 550 homeless, 1 109 454,9 ha
destroyed + 3 112 591,8 ha affected; 16 142,37 km of road destroyed + 69 295,59 km affected.
Emergencies per year go from 3 306 (2003) to 16 401 (2025).

## Built (slice 3)

- Domain: `HazardType.matchIn` per catalogue (`detailed` for the semester file, `grouped` for
  2003–2025); `EmergencyRecord.hazardCatalogue`; `isRecordedInCatalogue`; heavy rain counted with
  the record's catalogue; `countPerYear`; `toDepartmentName`. Sums keep five decimals (the history
  file has kilometres such as 0,00025).
- Infrastructure: `indeciHistoryRowSchema` and `parseIndeciHistoryCsv` (shared row parsing in
  `indeci-csv.ts`); the repository takes a `fileLayout` (`semester` or `history`) and parses each
  downloaded text once. Fixture: header and 8 unmodified lines of `BD_2003-2025_EMERGENCIAS.csv`.
- Application: `EmergencyDatasets` (`code`, `label`, repository) chosen by `periodCode`, unknown
  codes fall back to the first; `periods`, `filters.period`, `filters.hazardType.isRecordedInPeriod`
  and `timeline` (per month inside one year, per year otherwise). The CSV name adds the period when
  it is not the latest (`zonas-afectadas-peru-2003-2025-2026-12-14.csv`).
- Presentation: "Periodo" select; links and CSV keep `?periodo=` only for a period other than the
  latest; history note instead of the lag note; "Emergencias por año"; the Helada notice instead of
  figures over 2003–2025.
- Real data, 2026-12-14: 142 139 emergencies, 4 222 046,6992 ha damaged, 2 463 550 homeless, 3 595
  deaths, yearly counts 3 306 (2003) … 16 401 (2025), all equal to an exact sum over the file; Puno
  first (6 327 emergencies, 845 by heavy rain, 818 017 ha); Inundación 7 614; Cusco 106 districts
  with floods, Challabamba first (8 emergencies, 8 236 ha); Áncash 60 districts with floods in the
  CSV. The first request of the period takes about 7 s (download and parsing), the next ones 0,25 s.
  Browser: 1280 px dark, 375 px light, no horizontal scroll.

## Built (slice 2)

- Domain: `HAZARD_TYPES`, `resolveHazardType`, `isOfHazardType`, `toRegionCode`;
  `findEmergencyPeriod`, `summarizeEmergencies(records, period)`, `summarizeDistricts`.
  `EmergencyRecord` gains `districtUbigeo`, `province`, `district` (`COD_UBIGEO`, `PROV`, `DIST`).
- Application: `selectEmergencies` (shared by both use cases); `getAffectedZones(selection)` adds
  hazard types, regions, filters and the 15 most damaged districts; `getAffectedZonesCsv`.
- Presentation: `EmergencyFilterForm`, `DamageFiguresTable` (regions and districts),
  `DistrictDamageTable`; region names link to their districts; key figures name the chosen type;
  sentences for "all shown", "only one" and "none".
- Route `/zonas-afectadas.csv`. Shared: `writeCsvDocument` (`shared/application`, prices uses it),
  `FilterSelect` and `CsvDownloadLink` (`shared/ui`).
- Real data, 2026-12-13: Inundación 303 emergencies, 13 217,14 ha, 25 regions; Cusco 9 districts
  with floods; Cusco 84 districts in all (Layo first, 2 921,52 ha); CSVs with 26 regions, 9 and 34
  districts (Lima Metropolitana). Browser: 1280 px light, 375 px dark, no horizontal scroll.

## Built (slice 1)

| Layer          | Piece                                                                                                                                           |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Domain         | `EmergencyRecord`, port `EmergencyRecordRepository`, service `summarizeEmergencies` (period, totals, months without gaps, hazards, departments) |
| Application    | `makeGetAffectedZones` → `available` (top 5 hazards, top 12 departments by hectares damaged, provenance `calculated`) or `unavailable`          |
| Infrastructure | `createIndeciEmergencyRecordRepository` (Latin-1 fallback charset), mapper `parseIndeciEmergenciesCsv`, schema `indeciEmergencyRowSchema`       |
| Presentation   | `AffectedZonesPage` with the lag notice, `EmergencyKeyFigures`, `EmergenciesOverTime`, `DepartmentDamageTable`                                  |
| Route          | `app/routes/affected-zones.tsx` at `/zonas-afectadas`; menu item "Zonas afectadas"; "INDECI" in the footer sources                              |

Department and hazard names are shown in Spanish sentence case from the capitals of the file
("MADRE DE DIOS" → "Madre de Dios", "INUNDACIÓN POR DESBORDE DE RIO" → "Inundación por desborde de
rio"); INDECI's own spelling is kept.

Fixture: `infrastructure/__fixtures__/indeci-bd-2026-semestre-i-excerpt.csv`, nine unmodified lines
of the real file plus its header, in Latin-1 with CRLF; `.gitattributes` keeps fixtures byte for
byte.

### Verified with real data (2026-12-13)

Use case with the real file: 9 352 emergencies, 1 ene – 30 jun 2026, 62 433,45 ha damaged, 59 987
homeless, 94 deaths, 26 departments; months 1 848 / 2 498 / 2 629 / 1 158 / 643 / 576; hazards
Lluvias intensas 5 510, Incendios urbanos 904, Deslizamiento 635, Vientos fuertes 517, Granizadas
249; Cusco first (11 753,81 ha), then Puno (11 677,27) and Ucayali (7 861,85). All match the file
and the canvas, except the rain column noted above. Browser: 1280 px light and 375 px dark; the page
has no horizontal scroll and the table scrolls inside its box.

## CENEPRED scenarios (2026-12-14)

Developer decision 4: "Zonas afectadas" also shows the CENEPRED rain risk scenarios, without a level
(the SIGRID list has none). The block comes from the `el-nino` public API
(`RainRiskScenariosSection`, `getRainRiskScenarios`); it fails on its own without hiding the INDECI
blocks.

## Manual records: COEN season and rivers (2026-12-14)

ADR 0019. `infrastructure/records/coen-season-reports.json` and `river-alerts.json`, validated by
`recorded-coen-season-report-repository.server.ts` and `recorded-river-alert-repository.server.ts`.
Use cases `getCurrentSeasonEmergencies` (latest report by `publishedOn`, kind `official`, source
"COEN, {reportName}") and `getRiverAlerts` (alerts of the latest `observedOn`, red → orange →
yellow, source "SENAMHI, Phisis"). Blocks "Temporada de lluvias actual" and "Ríos en alerta" on
Zonas afectadas; both records are empty today, so both show "Fuente por integrar". Only the developer
adds entries.

## Damage of every department (2026-12-14)

`getDepartmentEmergencies` groups the latest INDECI dataset by the first two digits of the district
UBIGEO and adds up the damage of each department (`calculated`). Departments without records are
not listed; the map reads them as "sin emergencias registradas". Used by the region map of the
Panel nacional. Real data: 25 departments, 1 ene – 30 jun 2026; Piura 388 emergencies, 39 173
affected, 1 639,55 ha, the same as `getRegionEmergencies`.
