# Design gap inventory

Date: 2026-12-13 · Reference: the "Monitor El Niño Perú: pantallas" canvas (5 screens, light and
dark) · App compared: `main` at `6870abb` (PR #8), dev server at 1280 px.

This page lists what the canvas shows and the app does not (or shows differently), screen by
screen, so that the remaining work is planned instead of discovered. Figures in the canvas are
sample values; the app only shows what the sources publish, so numbers will differ even when a block
is built.

## Status legend

| Status           | Meaning                                                                          |
| ---------------- | -------------------------------------------------------------------------------- |
| **Built**        | In the app and close to the design.                                              |
| **Planned**      | Already in a feature's slice table.                                              |
| **Proposed**     | Not planned yet; source and behaviour are clear, so it can become a slice.       |
| **Decision**     | Needs the developer's decision first (product, data source, rule, scope).        |
| **Different**    | Differs on purpose, because of a recorded decision or the data-reliability rule. |
| **Out of scope** | Left out by the developer's decision; recorded so it is not planned again.       |

## Shared shell (every screen)

| Design element                                                                                     | App today                                                                                           | Status           | Notes                                                                                                                                                                                                    |
| -------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Brand "Monitor El Niño Perú"                                                                       | "Monitor El Niño Perú" in the header and page titles                                                | **Built**        | Developer decision 1 (2026-12-14).                                                                                                                                                                       |
| Menu with 5 sections (adds "Zonas afectadas", "Ficha regional")                                    | 5 sections                                                                                          | **Built**        | "Ficha regional" added with its screen.                                                                                                                                                                  |
| Search "Buscar región, distrito o alimento"                                                        | Same label: 25 departments, 6 key foods, and the 1 891 districts and 196 provinces of the INEI list | **Built**        | Base UI Autocomplete; districts and provinces come from the resource route `/buscar-lugares` (ADR 0020).                                                                                                 |
| Light/dark switch button                                                                           | Theme follows the system                                                                            | **Different**    | ADR 0014: the switch only exists in the canvas; a toggle needs a new ADR.                                                                                                                                |
| "Configurar alertas" button                                                                        | None                                                                                                | **Out of scope** | ADR 0018 rejected (2026-12-15): no alerts or subscriptions for now.                                                                                                                                      |
| ENFEN banner with magnitude and "Próximo comunicado: lunes 14 dic 2026"                            | Status, current magnitude "hasta {mes año}", communiqué, next date, "Ver detalles"                  | **Built**        | Next date without the weekday. Hidden while the ENFEN record is empty, so not seen with real data yet.                                                                                                   |
| Footer list of sources                                                                             | "Fuentes: ENFEN · NOAA CPC · MIDAGRI (SISAP) · CENEPRED (SIGRID)"                                   | **Built**        | Only the sources the app reads today; the list grows with each one.                                                                                                                                      |
| Footer "Datos actualizados el …"                                                                   | "Datos actualizados el 14 dic 2026, 11:01 (hora de Lima)"                                           | **Built**        | The cached HTTP client keeps the real download time; the footer shows the oldest download still in use for the page, in Lima time.                                                                       |
| Eyebrow line above the title (e.g. "Precios de alimentos · mayoristas y minoristas")               | Section line on El Niño hoy, Zonas afectadas and Precios                                            | **Built**        | `PageHeading` (decision 2).                                                                                                                                                                              |
| Headline that states the news (e.g. "El mar frente al Perú está 6,4 °C más caliente de lo normal") | Generated from figures the screen shows                                                             | **Built**        | El Niño hoy: Niño 1+2 anomaly; Precios: food with the largest rise; Zonas afectadas: canvas title. Panel nacional: canvas title with the eyebrow; Ficha regional: rain of the region against its normal. |
| Cards with a light shadow (`0 1px 2px rgb(0 0 0 / 5%)`)                                            | `shadow-xs` on every solid card                                                                     | **Built**        |                                                                                                                                                                                                          |

## 1 · Panel nacional (`national-dashboard`, slices 1–3 done)

| Design element                                                     | Status    | Notes                                                                                                                                                    |
| ------------------------------------------------------------------ | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Filters "Fecha" (hoy, 7 días, 30 días) and "Región"                | **Built** | "Fecha" changes only the rain of the map and summary; "Región" focuses the map and the price risks (developer decision 2026-12-14).                      |
| KPI: Niño 1+2 anomaly with level chip                              | **Built** | Slice 1. No chip: the weekly anomaly has no official threshold (decision, 2026-12-14).                                                                   |
| KPI: ONI with comparison to past peaks                             | **Built** | Against the 2 strongest past peaks, with the NOAA strength category.                                                                                     |
| KPI: rain in a city, last 30 days vs normal                        | **Built** | `weather`: capital with the most rain against its 2020–2025 average (ERA5; developer decision 2026-12-14, replaces the 1991–2020 normal).                |
| KPI: Lima inflation, 12 months                                     | **Built** | Slice 2, BCRP API, 24 h cache, with "Sobre la meta del BCRP (1 % – 3 %)".                                                                                |
| Region cartogram with layers (tabs) and region detail panel        | **Built** | Layers "Lluvia 7 días" and "Cultivos dañados 2026", canvas layout. No "Principales productos" until the SIEA record has entries.                         |
| "Últimas novedades" feed (CENEPRED, ENFEN, prices, weather events) | **Built** | ADR 0021: CENEPRED scenarios and Lima yearly highs (FrutiData), last 14 days, at most 8; ENFEN and rain events left out by the developer; no "Ver todo". |
| "Alimentos con riesgo de alza" table with risk and reason          | **Built** | Slice 3: per food, the region with the largest rise against last month over 25 SISAP departments. No "reason" (no source states it).                     |

## 2 · El Niño hoy (`el-nino`, slices 1–3 done)

| Design element                                                             | App today                                                                | Status        | Notes                                                                                                                                       |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| KPI row: ENFEN status tile, Niño 1+2, Niño 3.4, "Duración prevista"        | `ElNinoKeyFigures` with the four tiles                                   | **Built**     | "Duración prevista" = last month of the magnitude outlook. The ENFEN and duration tiles show real data only once the record is transcribed. |
| Niño 1+2 tile: "+2,4 °C desde agosto"                                      | "+1,0 °C en 4 semanas (desde el 11 nov 2026)" next to the weekly change  | **Different** | Developer decision (2026-12-15): a moving 4-week window instead of a fixed month.                                                           |
| Weekly chart with crosshair and tooltip                                    | Built                                                                    | **Built**     |                                                                                                                                             |
| Dashed reference line in the chart (ICEN note)                             | Only the 0 °C line                                                       | **Different** | Developer decision (2026-12-13): only the 0 °C line.                                                                                        |
| "Pronóstico oficial" timeline: period, magnitude and a sentence per period | `EnfenForecastTimeline` beside the chart: period and magnitude chip      | **Built**     | Still missing: the sentence per period (needs a transcribed field, **Decision**) and the "Hoy" marker on the current period.                |
| "¿Qué tan fuerte es frente a otros Niños?" ONI peaks                       | Built (title "Picos de El Niño según el ONI")                            | **Built**     |                                                                                                                                             |
| "Impacto esperado por zona": typical-pattern table with a level per zone   | "Zonas en riesgo por lluvias según CENEPRED" card                        | **Different** | Developer decision (2026-12-13): CENEPRED scenarios instead of the research pattern.                                                        |
| —                                                                          | CENEPRED card lives here; the canvas puts scenarios in "Zonas afectadas" | **Built**     | Decision 4: shown on both screens.                                                                                                          |

## 3 · Zonas afectadas (`emergencies`, slices 1–3 done)

| Design element                                                                    | Status                   | Notes                                                                                                            |
| --------------------------------------------------------------------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| Filters "Tipo de peligro" and "Periodo"                                           | **Built** / **Proposed** | Hazard type built (strict groups). Periodo built: "Ene–jun 2026" and "2003–2025"; "Últimos 30 días" not offered. |
| KPIs: emergencies, crop hectares damaged, people left homeless, deaths            | **Built**                | INDECI open data, sums `calculated`, to 30 jun 2026 (lags a semester).                                           |
| Note that INDECI data stops at 30 jun 2026                                        | **Built**                | The date comes from the last record, not from code.                                                              |
| "Escenarios de riesgo vigentes" with a level per scenario (Muy alto, Alto, Medio) | **Built**                | Decision 4: CENEPRED scenarios also here, without a level (shared from `el-nino`).                               |
| Emergencies by month chart and main hazards list                                  | **Built**                | Horizontal bars with the value beside each bar.                                                                  |
| Damage by region table                                                            | **Built**                | Top 12 by hectares damaged. Column "Por lluvias intensas" (Cusco 446; the canvas says 479).                      |
| District drill-down and "Descargar CSV"                                           | **Built**                | Slice 2. Region names link to their districts.                                                                   |
| "Ríos en alerta"                                                                  | **Built**                | SENAMHI Phisis. Manual record (ADR 0019); shows "Fuente por integrar" until the developer transcribes an entry.  |
| Current season (from November)                                                    | **Built**                | COEN reports. Manual record (ADR 0019); shows "Fuente por integrar" until the developer transcribes an entry.    |

## 4 · Precios (`prices`, slice 1 done)

| Design element                                         | App today                                                         | Status        | Notes                                                                                                                                                          |
| ------------------------------------------------------ | ----------------------------------------------------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Region filter                                          | Built ("Región", GET form)                                        | **Built**     | With "Todas" (`?region=todas`).                                                                                                                                |
| Filters "Alimento" and "Precio" (mayorista, minorista) | `PriceFilterForm`, `?alimento=`, `?precio=`                       | **Built**     | Slice 2.                                                                                                                                                       |
| Table with a "Región" column across regions ("Todas")  | `FoodPricesAcrossRegionsTable` and its CSV                        | **Built**     | One food in the 25 departments; with "Todos" the page asks to choose a food (2026-12-14).                                                                      |
| Variation against October                              | Against the previous month                                        | **Different** | Developer decision (2026-12-13).                                                                                                                               |
| "Riesgo" column and status chips                       | None                                                              | **Built**     | Slice 3, rule of decision 3.                                                                                                                                   |
| Summary cards per food (price, variation, level)       | "Mayor alza del mes por alimento"                                 | **Built**     | The variety and market with the largest rise, against the previous month, with its risk level.                                                                 |
| Lima potato chart (FrutiData daily series)             | `LimaPotatoPriceChart`                                            | **Built**     | Monthly averages of Amarilla, Canchán and Blanca from FrutiData's daily series (2026-12-14).                                                                   |
| Lemon chart with the "Piura sube antes que Lima" note  | Lemon chart (FrutiData) with a Lima–Piura rise comparison (SISAP) | **Different** | Developer decision (2026-12-15): a comparison without a conclusion instead of the interpretation.                                                              |
| "Descargar CSV"                                        | `/precios.csv` with the shown selection                           | **Built**     | Slice 2.                                                                                                                                                       |
| "Pescado" in the food filter                           | Six key foods                                                     | **Built**     | Separate "Pescado" block on Precios (not in the SISAP filter). Manual record (ADR 0019); shows "Fuente por integrar" until the developer transcribes an entry. |

## 5 · Ficha regional (`region-profile`, slice 1)

| Design element                                                           | Status           | Notes                                                                                                                                          |
| ------------------------------------------------------------------------ | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Region, province and district selectors                                  | **Built**        | INEI UBIGEO 2022 list (ADR 0020). Province and district narrow the INDECI emergencies; weather and prices stay departmental.                   |
| KPIs: rain 30 days vs normal, 7-day forecast, emergencies, crops damaged | **Built**        | Open-Meteo at the capital (model); INDECI emergencies and crops of the latest file (to 30 jun 2026).                                           |
| 7-day forecast strip, daily rain and temperature charts                  | **Built**        | Strip, "Lluvia día a día" and "Temperatura día a día" (ERA5 + forecast, gap as "Sin dato"). No "máxima normal": no temperature average record. |
| "Qué produce y cómo le afecta": national share and harvest calendar      | **Built**        | "Qué produce {región}" block, MIDAGRI SIEA. Manual record (ADR 0019); shows "Fuente por integrar" until the developer transcribes an entry.    |
| Same table: prices and variation per crop                                | **Built**        | `RegionalPriceTable` of `prices` for the region (SISAP).                                                                                       |
| Same table: risk and reason                                              | **Built**        | Risk column of Precios slice 3; no "reason" text (no source states it).                                                                        |
| Most affected districts                                                  | **Built**        | INDECI, sorted by affected people, with UBIGEO.                                                                                                |
| "Recibe alertas de Piura" form (email or WhatsApp)                       | **Out of scope** | ADR 0018 rejected (2026-12-15): no alerts or subscriptions for now.                                                                            |

## Developer decisions (2026-12-14)

The developer asked to finish everything the canvas shows and answered every open decision:

1. **Name**: the header and page titles say "Monitor El Niño Perú". (The codebase and the docs keep
   "Harvest Watch" as the project name; `CLAUDE.md` is not changed without asking.)
2. **Headlines**: yes, with a fixed template per screen that only quotes figures the screen already
   shows with their source. Without the figure, the fixed title stays. The eyebrow line comes with
   them.
3. **Price risk**: from the variation against the previous month only: **Muy alto** ≥ +50 %,
   **Alto** +20 % to +50 %, **Vigilar** +5 % to +20 %, **Estable** below +5 %.
4. **CENEPRED scenarios**: on "El Niño hoy" and "Zonas afectadas", without a level.
5. **Open-Meteo** (model data): one point per department capital; rain over 30 days against the
   1991–2020 normal and a 7-day forecast. **Changed later the same day**: the reference is the
   2020–2025 average of the same dates, called "promedio 2020–2025" on screen, never "normal"
   (see `docs/features/weather.md`).
6. **Search** (regions, districts, foods, in the browser) and **alerts and subscriptions**: in
   scope. Alerts need a backend, message sending and personal data handling: they start with a
   `Proposed` ADR and the dependencies the developer installs. **Changed 2026-12-15**: the developer
   rejected ADR 0018, so alerts are out of scope for now.
7. **Manual records** for sources without an API: current emergency season (COEN reports), rivers
   (SENAMHI Phisis), crop production (MIDAGRI SIEA) and fish prices. The developer transcribes them;
   the agent never fills them.
8. **"Datos actualizados el …"**: store the real fetch time with each cached response and show it.

Level labels: the ONI shows the usual NOAA strength categories (débil 0,5, moderado 1,0, fuerte 1,5,
muy fuerte 2,0 °C); the inflation is compared with the BCRP target range (1 % – 3 %); the weekly
Niño 1+2 anomaly has no official weekly threshold, so it has no label.

## Suggested order (proposal)

1. ~~**Shell, small and safe:** card shadow, footer sources, banner with magnitude and next date.~~
   Done on 2026-12-13 (`feature/app-shell-design`). Eyebrow and update date moved to decisions.
2. ~~**El Niño hoy layout:** four-tile KPI row and the official forecast timeline.~~ Done on
   2026-12-13 (`feature/el-nino-design-layout`).
3. ~~**Precios slice 2:** "Alimento" and "Precio" filters and CSV.~~ Done on 2026-12-13
   (`feature/prices-filters-csv`). Summary cards and "Todas las regiones" stay proposed.
4. ~~**Zonas afectadas slice 1:** INDECI open data (KPIs, by month, by region) with the lag notice.~~
   Done on 2026-12-13 (`feature/emergencies-indeci`).
5. The rest after decisions 3–7.
