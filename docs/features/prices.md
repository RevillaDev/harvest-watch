# Feature: `prices` — food prices

Folder: `app/features/prices/` · Route: `/precios` · Screen: "Precios" (screen 4 of the reference
canvas).

## Purpose

Answer the fifth product question: **what are food prices today in each region, and are they going
up?** Slice 1 shows, for one region at a time, the monthly average price per kilogram of the key
foods in wholesale and retail markets, and how much it changed against the previous month.

Differences with the reference canvas: [design gap inventory](../project/design-gap-inventory.md).

## Slices

| Slice | Content                                                                                                  | Sources          | Status |
| ----- | -------------------------------------------------------------------------------------------------------- | ---------------- | ------ |
| 1     | One region (URL `?region=`): key foods by variety, wholesale and retail, last 3 months per kg, variation | MIDAGRI SISAP    | Done   |
| 2     | Filters "Alimento" and "Precio" (URL `?alimento=`, `?precio=`) and "Descargar CSV" of the shown table    | MIDAGRI SISAP    | Done   |
| 3     | Price risk level from the variation against the previous month (developer decision 3)                    | MIDAGRI SISAP    | Done   |
| Cards | Summary card per food: the variety and market with the largest rise of the month                         | MIDAGRI SISAP    | Done   |
| All   | "Región: Todas" (URL `?region=todas`): one food in the 25 departments, largest rise first, and its CSV   | MIDAGRI SISAP    | Done   |
| Lima  | "Papa en mercados mayoristas de Lima": monthly average of the daily series of three varieties            | FrutiData        | Done   |
| Lemon | "Limón sutil en mercados mayoristas de Lima" and the Lima–Piura rise of the bag lemon                    | FrutiData, SISAP | Done   |

## Decisions (developer, 2026-12-13)

- Slice 1 shows **one chosen region**; the region is a URL search param so it survives reloads.
  Default: Lima (`150000`).
- **Variation against the previous month** (the reference canvas compared with October; the
  developer chose the previous month: simple and self-explaining).
- **Prices in S/ per kg**, converted with the equivalence SISAP publishes for each unit
  (S/ 124,75 per 50 kg bag → S/ 2,50/kg). The converted price and the variation are labelled
  `calculated`; the published unit is shown next to the price when it is not the kilogram.
- **Key foods**: potato `0104`, rice `0401`, lemon `0611`, onion `0212`, tomato `0228`,
  plantain `0629` (the six of the research notes).

## Decisions (developer, 2026-12-13, slice 2)

- Slice 2 is the **filters and the CSV** for the chosen region: no new source and no extra SISAP
  requests. A food across every region (28 requests a day) and the FrutiData chart stay for later.
- Summary cards, when built, show for each food **the variety and market with the largest rise**
  of the month, naming them on the card.

## Source access (2026-12-13)

`GET http://sistemas.midagri.gob.pe/sisap/portal2/ciudades/resumenes/filtrar` with
`region=<code>`, `variables[]=may_precio_prom`, `variables[]=min_precio_prom`,
`fecha=DD/MM/YYYY`, `anios[]=<year>`, `meses[]=<MM>` (repeatable), `productos[]=<code>`
(repeatable), `periodicidad=mensual`, `__ajax_carga_final=consulta`, `ajax=true`.

- Answers an HTML fragment, `text/html; charset=iso-8859-1`; names come as HTML entities
  (`Lim&oacute;n`). Plain `http`.
- Header row: `Código | Producto / Unidad de medida | Equivalencia (kg./lt) | Año | Precios | Anual |
Oct | Nov | Dic` (one column per requested month, after `Anual`).
- Rows, in order: a **variety** row (`<b>061101 </b>` + name, e.g. "Limon sutil bolsa"); a **unit**
  row (unit name + equivalence in kg); one **value** row per year and variable ("May. prom." =
  wholesale, "Min. prom." = retail) with one cell per month. A unit row can be followed by both
  variables, and a variety can have several unit rows (plantain "isla": "Cajon" 14 kg and "Ciento"
  25 kg for wholesale). Empty cells mean no data.
- Region list (form `select[name=region]`): 25 departments (`<UBIGEO>0000`, `070000` is Callao) and
  three cities: `030201` Andahuaylas, `060401` Chota, `060801` Jaén.
- Checked values, Junín, 13 dic 2026 (Anual, Oct, Nov, Dic): papa canchán wholesale per kg 1.92,
  1.17, 1.51, 3.10; arroz extra wholesale per 50 kg sack 184.66, 184.10, 184.67, 185.22.
- Piura, limón sutil, wholesale per 50 kg bag: Oct 100.00, Nov 100.83, Dic 124.75.
- The current month is an average of the days published so far.
- SISAP is an internal endpoint (see `docs/project/data-sources.md`): one request per region and
  day, through the server cache (24 h).

### Parsing rules

- A variety keeps its 6-digit code and name (entities decoded, trimmed); its food is the first four
  digits.
- For each variety and market level, the **kilogram** unit wins when published; otherwise the first
  unit listed. Price per kg = published price ÷ equivalence.
- A row or cell that does not parse is an `InvalidSourcePayloadError`; an empty cell is "no data".

- A query without data answers HTTP 200 with one exact page, `<p class=mensajeDeError>EL SISTEMA
sugiere para este reporte…</p>` (245 bytes, `__fixtures__/sisap-no-data.html`) and no table: only
  that page means "no varieties". **Correction (2026-12-14):** under load SISAP also answers other
  pages with the same class and no report (Cajamarca got an 889-byte one in a burst of 8 parallel
  requests and its full report alone). Any page without the report other than the known no-data
  page is now an `InvalidSourcePayloadError`: the block shows its unavailable notice instead of
  "SISAP no publica precios", the national table counts the region as not read, and the cache does
  not keep it. Seen on the region profile of Piura on 2026-12-14 while several dev-server reloads
  read the 25 regions at once. The busy page itself could not be recorded again (two more bursts
  answered normally), so the test uses a stand-in message. When the months cross into a new year, the report has one value
  row per year and variable, and the month columns keep the requested order (checked with Junín
  lemon, Nov 2025 – Jan 2026).
- The HTTP client now decodes text with the charset in `Content-Type` (UTF-8 when none is declared).

## Built (slice 1)

- Domain: `KEY_FOODS`, `PRICE_REGIONS` (+ `resolvePriceRegion`, Lima by default),
  `convertToPricePerKilogram` (rounded to the cent from the published cents),
  `calculatePriceVariationPercentage`, port `RegionalPriceRepository`. `CalendarMonth`, `monthOf`
  and `addMonths` moved to `shared/domain`.
- Use cases: `getRegionalPrices` (last 3 months, foods in key order, varieties by name, wholesale
  before retail) and `getPricesScreen` (region, regions to pick, prices or `unavailable`).
- Infrastructure: `createSisapRegionalPriceRepository` + `parseSisapMonthlyReportHtml`; recorded
  fixtures under `__fixtures__/`; 24-hour server cache per URL.
- Presentation: `RegionPicker` (GET form, `?region=`, works without JavaScript), `PriceVariation`
  (arrow + "Sube/Baja/Igual" + whole percent), `RegionalPriceTable` (food groups, published unit
  when not kg, "Sin dato", keyboard-scrollable on narrow screens, source and calculated note),
  `PricesPage`. Route `/precios`, menu item "Precios".
- The variation is shown without status colours: the risk level is slice 3.

## Built (slice 2)

- Domain: `resolveKeyFood` and `resolveMarketLevel` (`price-filters.ts`; `mayorista` → wholesale,
  `minorista` → retail; missing or unknown means no filter).
- `getPricesScreen` takes `foodCode` and `marketLevel`, gives `foods` and `filters`, and filters the
  regional prices after the fetch, so SISAP is still asked for every key food once a day and the
  cached report serves every filter. A food with no row for the chosen level stays, with "SISAP no
  publica precios minoristas/mayoristas en esta región."
- `getPricesCsv` + resource route `/precios.csv` (same search params): one line per variety and
  market level; UTF-8 with BOM (Excel shows the accents), comma separator, dot decimals, months as
  `YYYY-MM`, empty cell for no data; every line has "Fuente", "Fecha de consulta" and "Tipo de
  dato" ("Calculado por Harvest Watch a partir de dato oficial"). File
  `precios-<region>-<YYYY-MM-DD>.csv`. HTTP 503 with a plain message when SISAP fails.
- Presentation: `PriceFilterForm` (replaces `RegionPicker`: Región, Alimento "Todos", Precio
  "Mayorista y minorista") and the "Descargar CSV" link in the table header. Since 2026-12-14 the
  selects, the link and the CSV writer are the shared `FilterSelect`, `CsvDownloadLink` and
  `writeCsvDocument`.

## Built (summary cards, 2026-12-14)

- Application: `findLargestPriceRises(foods)` (`application/largest-price-rises.ts`) picks, for
  each food, the row with the largest variation against the previous month; with no rise it gives
  the smallest fall, ties keep the table order, and a food without two prices to compare has no
  card. `getPricesScreen` gives `largestRises` next to the filtered prices, so the cards follow the
  "Alimento" and "Precio" filters.
- Presentation: `LargestPriceRises` above the table, "Mayor alza del mes por alimento": food, price
  per kg of the current month, variety, market, month "(en curso)" and the variation "frente a"
  the previous month. Source tag "Calculado por Harvest Watch", dated by the SISAP report. No risk
  level until slice 3.
- Fix: the table's scroll box is `relative`, so the hidden "Sube"/"Baja" labels no longer widen
  the page on phones (706 px at 375 px since slice 1).
- Real data, 2026-12-14: Lima, papa única mayorista S/ 4,71 (+80 %), limón sutil bolsa mayorista
  S/ 1,50 (+25 %), plátano isla minorista S/ 4,13 (+3 %); Piura minorista, tomate S/ 8,48 (+81 %).
  Each card matches its row in the table. Browser: 1280 px light, 375 px dark.

## Built (slice 3, price risk, 2026-12-14)

- Rule (developer decision 3, 2026-12-14): the variation against the previous month only.
  **Muy alto** ≥ +50 %, **Alto** +20 % to +50 %, **Vigilar** +5 % to +20 %, **Estable** below +5 %
  (falls included). Zones at risk and production are not part of the rule: SIEA has no API.
- Domain: `classifyPriceRisk` (`domain/value-objects/price-risk.ts`). Application: every
  `VarietyPriceRow` and `FoodPriceRise` carries `riskLevel` (null without a variation).
- Presentation: `PriceRiskChip` (icon and text, never colour alone) in the "Riesgo" column and on
  each summary card; the rule is written under the source of both blocks. The CSV adds "Riesgo de
  alza".
- Real data (SISAP Lima, 2026-12-14): papa única mayorista +79,8 % Muy alto; limón sutil +24,9 %
  Alto; cebolla roja +31,5 % Alto; tomate +6,4 % Vigilar; arroz superior +3,8 % Estable.

## Built ("Todas las regiones", 2026-12-14)

- URL `?region=todas`. The region picker offers "Todas" first; the food and market filters still
  apply. Only the 25 departments are read (not Andahuaylas, Chota or Jaén), one at a time like the
  national table.
- Application: `getFoodPricesAcrossRegions` (the food's rows of every department that answered,
  largest variation first, rows without variation last, ties by region name; counts regions asked,
  read and with prices; dated by the oldest answer, kind `official`). `getPricesPage` picks the view:
  a region code gives the existing `getPricesScreen`; `todas` with a food gives the table, without a
  food asks to choose one, and a failure gives the unavailable notice. The batch reading is shared
  with the national table (`application/read-regional-prices-in-batches.ts`).
- Presentation: `FoodPricesAcrossRegionsTable` ("{Alimento} en todas las regiones": Región, Variedad,
  Mercado, three months, Variación, Riesgo; each region links to its own prices of the food; a line
  says in how many regions SISAP publishes the food and how many did not answer). Without a food,
  "Todas las regiones" lists the six foods as links. The headline names the largest rise.
- CSV: `/precios.csv?region=todas&alimento=…` downloads the same rows
  (`precios-{alimento}-todas-las-regiones-{fecha}.csv`); without a food there is no file.
- Real data (SISAP, 2026-12-14): potato gives 201 rows, 24 of 25 regions with prices, first Junín
  papa yungay mayorista S/ 1,13 / 1,50 / 3,50 (+133,3 %); retail lemon starts with Huánuco
  S/ 3,05 / 3,08 / 3,54; wholesale rice CSV has 45 rows (Lambayeque arroz extra 2,72 / 2,73 /
  2,86 per kg). All equal the raw SISAP report.
- Differences with the canvas: "Todas" with "Todos" asks for a food instead of listing ~400 rows;
  the variation is against the previous month (decision of 2026-12-13).

## Built (Lima potato chart, 2026-12-14)

- Source: `GET https://frutidata.agromercado.gob.pe/api/public/cultivos/papa` (JSON, about 850 KB,
  no charset declared, one request a day through the 24 h cache). The chart used is the one titled
  "Precio promedio en mercados mayoristas de Lima Metropolitana (S/ kg) año 2026"; its own source
  line says "Elaborado por DOM Agromercado. A base de SISAP - MIDAGRI". Ten varieties, one point a
  day from 1 Jan to 14 Dec 2026 (348 days).
- Parsing rules (`frutidata-crop-response.schema.ts`, adapter
  `frutidata-lima-wholesale-price-repository.server.ts`, generalized on 2026-12-15):
  - Dates come as `DD/MM/YY` and, since 11 Dec, as `DD/MM/YYYY`; both are read.
  - Prices under one sol come without the leading zero (`.93`); `null` or empty means no price.
  - **Source error (2026-12-14):** 12 Feb 2026 is published as `12/12/26` between 11 and 13 Feb in
    all ten varieties, so 12 Dec appears twice. A repeated date that is not between its neighbours
    is dropped, not corrected: February is averaged over 27 days. If FrutiData fixes the label, the
    day comes back on its own.
  - **Source change (2026-12-15):** FrutiData now labels the real 12 Dec as `12/12/26 (1)`, while
    12 Feb is still `12/12/26`. A ` (n)` suffix after the date is read and ignored; until then the
    chart showed its unavailable notice. Fixture `frutidata-papa-2026-12-15-numbered-date.json`.
  - A chart missing, a date or price in another format, or no price at all is an
    `InvalidSourcePayloadError`; the block shows its unavailable notice.
  - Provenance: "MIDAGRI, FrutiData (con datos de SISAP)", observed on the last day with a price,
    kind `official`.
- Application: `getLimaWholesalePrices({ crop: "potato" })` keeps Amarilla, Canchán and Blanca (the canvas varieties) in
  the year of the latest price, averages each month over its days with a price, and gives each
  variety its latest and its highest daily price. Kind `calculated`.
- Presentation: `LimaWholesalePriceChart` (`crop="potato"`) on Precios, between the summary cards and the table (in
  every view). One line per variety in a fixed colour (`chart-1` Amarilla, `chart-2` Canchán,
  `chart-3` Blanca), direct labels at the line ends kept apart, a legend, a tooltip per month, the
  current month marked "del 1 al N", a sentence on the highest daily price of the year, the monthly
  table, and the source with the daily period. On phones the axis names every third month.
- Real data (2026-12-14): December (1–14) amarilla S/ 4,89, canchán S/ 5,27, blanca S/ 3,11;
  canchán July S/ 0,99 (31 days); highest canchán S/ 5,95 on 11 Dec. All equal to averaging the raw
  JSON by hand. The fixture `frutidata-papa-2026-12-14-trimmed.json` is the recorded answer keeping
  only 1–5 Jan and December (both date formats and the misplaced `12/12/26`).

## Built (Lima lemon chart, 2026-12-15)

- The FrutiData port, adapter, use case and chart take a crop (`LimaWholesaleCrop`: `potato`,
  `lemon`); the lemon comes from `/api/public/cultivos/limon`, the same Lima wholesale chart, series
  "Limon Sutil (Bolsa)" (the canvas's bag lemon; "Limon Sutil (Cajón)" is not shown). That page
  also holds weekly export charts labelled "Sem 1", so only the points of the Lima chart are
  validated as daily dates (`frutidataDailyPointsSchema`). Fixture
  `frutidata-limon-2026-12-15-trimmed.json`.
- Chart: "Limón sutil en mercados mayoristas de Lima, {año}", one line without legend, the price at
  its end, "El limón sutil llegó a S/ … el …, su precio diario más alto del año.", the monthly table
  and the source. Beside the potato chart from 1280 px, under it below. Month labels thin out to
  every third month by the card's width (container query), not the screen's.
- Note, developer decision (2026-12-15): the canvas's "Piura sube antes que Lima … suele ser la
  primera señal de un alza en Lima" is an interpretation, so it is replaced by a comparison without
  a conclusion. `getLemonRiseInLimaAndPiura` reads the SISAP monthly wholesale price of the bag
  lemon (`061101`) in Lima (`150000`) and Piura (`200000`) and its variation against the previous
  month; `LemonRiseNote` says "Limón sutil en bolsa, mayorista, diciembre (en curso) frente a
  noviembre: en Lima sube 24,4 % (S/ 1,49 por kg) y en Piura sube 24,6 % (S/ 2,51 por kg)." with
  the SISAP source. Nothing is shown if either region has no variation.
- Real data (2026-12-15): FrutiData bag lemon January S/ 1,12 … December (1–15) S/ 1,49, highest
  S/ 2,14 on 14 Apr (also 15 and 23 Apr); SISAP Lima +24,4 %, Piura +24,6 %. Today Piura does not
  rise before Lima, which is why the canvas's sentence was not kept.

## Manual record: fish prices (2026-12-14)

ADR 0019. `infrastructure/records/fish-prices.json` (each entry names its own source and document),
validated by `recorded-fish-price-repository.server.ts`. `getFishPrices` shows the prices of the
latest `observedOn` (kind `official`). Block "Pescado" at the end of Precios; empty today, so it
shows "Fuente por integrar". Only the developer adds entries.

## SISAP regions with no data (2026-12-14)

Apurímac (department, `030000`) answers the no-data page for the six key foods; SISAP publishes the
region's prices under Andahuaylas (`030201`). The national table reads it as a region without rows
(25 of 25 read).
