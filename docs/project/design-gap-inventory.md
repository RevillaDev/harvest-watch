# Design gap inventory

Date: 2026-12-13 · Reference: the "Monitor El Niño Perú: pantallas" canvas (5 screens, light and
dark) · App compared: `main` at `6870abb` (PR #8), dev server at 1280 px.

This page lists what the canvas shows and the app does not (or shows differently), screen by
screen, so that the remaining work is planned instead of discovered. Figures in the canvas are
sample values; the app only shows what the sources publish, so numbers will differ even when a block
is built.

## Status legend

| Status        | Meaning                                                                          |
| ------------- | -------------------------------------------------------------------------------- |
| **Built**     | In the app and close to the design.                                              |
| **Planned**   | Already in a feature's slice table.                                              |
| **Proposed**  | Not planned yet; source and behaviour are clear, so it can become a slice.       |
| **Decision**  | Needs the developer's decision first (product, data source, rule, scope).        |
| **Different** | Differs on purpose, because of a recorded decision or the data-reliability rule. |

## Shared shell (every screen)

| Design element                                                                                     | App today                                                                          | Status        | Notes                                                                                                                                                                               |
| -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Brand "Monitor El Niño Perú"                                                                       | "Harvest Watch"                                                                    | **Decision**  | The product name in `docs/project/overview.md` is Harvest Watch. Confirm which one ships.                                                                                           |
| Menu with 5 sections (adds "Zonas afectadas", "Ficha regional")                                    | 4 sections ("Zonas afectadas" added)                                               | **Planned**   | "Ficha regional" arrives with its screen.                                                                                                                                           |
| Search "Buscar región, distrito o alimento"                                                        | None                                                                               | **Decision**  | Needs a search index over regions, districts (UBIGEO) and foods; no feature owns it.                                                                                                |
| Light/dark switch button                                                                           | Theme follows the system                                                           | **Different** | ADR 0014: the switch only exists in the canvas; a toggle needs a new ADR.                                                                                                           |
| "Configurar alertas" button                                                                        | None                                                                               | **Decision**  | Alerts need a backend, sending (mail/WhatsApp) and personal data handling.                                                                                                          |
| ENFEN banner with magnitude and "Próximo comunicado: lunes 14 dic 2026"                            | Status, current magnitude "hasta {mes año}", communiqué, next date, "Ver detalles" | **Built**     | Next date without the weekday. Hidden while the ENFEN record is empty, so not seen with real data yet.                                                                              |
| Footer list of sources                                                                             | "Fuentes: ENFEN · NOAA CPC · MIDAGRI (SISAP) · CENEPRED (SIGRID)"                  | **Built**     | Only the sources the app reads today; the list grows with each one.                                                                                                                 |
| Footer "Datos actualizados el …"                                                                   | None                                                                               | **Decision**  | Adapters set `retrievedAt` to the day of the request, also for cached responses, so the date would always say "today". Needs the real fetch time stored with the cache entry first. |
| Eyebrow line above the title (e.g. "Precios de alimentos · mayoristas y minoristas")               | None                                                                               | **Decision**  | In the canvas it names the section above a news headline. With today's fixed titles it would repeat them, so it comes with decision 2 (headlines).                                  |
| Headline that states the news (e.g. "El mar frente al Perú está 6,4 °C más caliente de lo normal") | Fixed title ("El Niño hoy")                                                        | **Decision**  | Only if generated from the data with its source; needs a rule per screen.                                                                                                           |
| Cards with a light shadow (`0 1px 2px rgb(0 0 0 / 5%)`)                                            | `shadow-xs` on every solid card                                                    | **Built**     |                                                                                                                                                                                     |

## 1 · Panel nacional (`national-dashboard`, not started)

The app shows "Esta pantalla está en construcción." Everything below is missing.

| Design element                                                     | Status       | Notes                                                                          |
| ------------------------------------------------------------------ | ------------ | ------------------------------------------------------------------------------ |
| Filters "Fecha" (hoy, 7 días, 30 días) and "Región"                | **Proposed** | URL search params, as in Precios.                                              |
| KPI: Niño 1+2 anomaly with level chip                              | **Proposed** | Data exists (`el-nino`); the level chip needs a rule (**Decision**).           |
| KPI: ONI with comparison to past peaks                             | **Proposed** | Data exists (`el-nino`).                                                       |
| KPI: rain in a city, last 30 days vs normal                        | **Decision** | Open-Meteo (model data) is not integrated yet; which city or region?           |
| KPI: Lima inflation, 12 months                                     | **Proposed** | BCRP API (official), not integrated.                                           |
| Region cartogram with layers (tabs) and region detail panel        | **Decision** | Needs Open-Meteo and INDECI per region, and a tile layout for 25 departments.  |
| "Últimas novedades" feed (CENEPRED, ENFEN, prices, weather events) | **Decision** | Needs a rule for what becomes a news item.                                     |
| "Alimentos con riesgo de alza" table with risk and reason          | **Decision** | Needs the price risk rule (same as Precios slice 3) and prices across regions. |

## 2 · El Niño hoy (`el-nino`, slices 1–3 done)

| Design element                                                             | App today                                                                | Status        | Notes                                                                                                                                       |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| KPI row: ENFEN status tile, Niño 1+2, Niño 3.4, "Duración prevista"        | `ElNinoKeyFigures` with the four tiles                                   | **Built**     | "Duración prevista" = last month of the magnitude outlook. The ENFEN and duration tiles show real data only once the record is transcribed. |
| Niño 1+2 tile: "+2,4 °C desde agosto"                                      | Weekly change only                                                       | **Decision**  | Which reference month? (agosto is arbitrary).                                                                                               |
| Weekly chart with crosshair and tooltip                                    | Built                                                                    | **Built**     |                                                                                                                                             |
| Dashed reference line in the chart (ICEN note)                             | Only the 0 °C line                                                       | **Different** | Developer decision (2026-12-13): only the 0 °C line.                                                                                        |
| "Pronóstico oficial" timeline: period, magnitude and a sentence per period | `EnfenForecastTimeline` beside the chart: period and magnitude chip      | **Built**     | Still missing: the sentence per period (needs a transcribed field, **Decision**) and the "Hoy" marker on the current period.                |
| "¿Qué tan fuerte es frente a otros Niños?" ONI peaks                       | Built (title "Picos de El Niño según el ONI")                            | **Built**     |                                                                                                                                             |
| "Impacto esperado por zona": typical-pattern table with a level per zone   | "Zonas en riesgo por lluvias según CENEPRED" card                        | **Different** | Developer decision (2026-12-13): CENEPRED scenarios instead of the research pattern.                                                        |
| —                                                                          | CENEPRED card lives here; the canvas puts scenarios in "Zonas afectadas" | **Decision**  | Keep it here, move it, or show it in both when that screen exists.                                                                          |

## 3 · Zonas afectadas (`emergencies`, slices 1–2 done)

| Design element                                                                    | Status                   | Notes                                                                                                            |
| --------------------------------------------------------------------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| Filters "Tipo de peligro" and "Periodo"                                           | **Built** / **Proposed** | Hazard type built (strict groups). Periodo built: "Ene–jun 2026" and "2003–2025"; "Últimos 30 días" not offered. |
| KPIs: emergencies, crop hectares damaged, people left homeless, deaths            | **Built**                | INDECI open data, sums `calculated`, to 30 jun 2026 (lags a semester).                                           |
| Note that INDECI data stops at 30 jun 2026                                        | **Built**                | The date comes from the last record, not from code.                                                              |
| "Escenarios de riesgo vigentes" with a level per scenario (Muy alto, Alto, Medio) | **Decision**             | Scenarios exist (`el-nino`), but the SIGRID list has no level; it is only in each PDF.                           |
| Emergencies by month chart and main hazards list                                  | **Built**                | Horizontal bars with the value beside each bar.                                                                  |
| Damage by region table                                                            | **Built**                | Top 12 by hectares damaged. Column "Por lluvias intensas" (Cusco 446; the canvas says 479).                      |
| District drill-down and "Descargar CSV"                                           | **Built**                | Slice 2. Region names link to their districts.                                                                   |
| "Ríos en alerta"                                                                  | **Decision**             | SENAMHI Phisis has no automated endpoint validated; the canvas marks it "Fuente por integrar".                   |
| Current season (from November)                                                    | **Decision**             | Only COEN daily PDF reports exist; needs a manual record or a source decision.                                   |

## 4 · Precios (`prices`, slice 1 done)

| Design element                                         | App today                                   | Status        | Notes                                                                                        |
| ------------------------------------------------------ | ------------------------------------------- | ------------- | -------------------------------------------------------------------------------------------- |
| Region filter                                          | Built ("Región", GET form)                  | **Built**     | The canvas also offers "Todas".                                                              |
| Filters "Alimento" and "Precio" (mayorista, minorista) | `PriceFilterForm`, `?alimento=`, `?precio=` | **Built**     | Slice 2.                                                                                     |
| Table with a "Región" column across regions ("Todas")  | One region at a time                        | **Planned**   | Slice 2 ("a food across regions").                                                           |
| Variation against October                              | Against the previous month                  | **Different** | Developer decision (2026-12-13).                                                             |
| "Riesgo" column and status chips                       | None                                        | **Planned**   | Slice 3; needs the risk rule (**Decision**).                                                 |
| Summary cards per food (price, variation, level)       | None                                        | **Proposed**  | Rule decided: the variety and market with the largest rise. Without the level until slice 3. |
| Lima potato chart (FrutiData daily series)             | None                                        | **Planned**   | Slice 2.                                                                                     |
| Lemon chart with the "Piura sube antes que Lima" note  | None                                        | **Decision**  | The note is an interpretation; needs a rule or must be dropped.                              |
| "Descargar CSV"                                        | `/precios.csv` with the shown selection     | **Built**     | Slice 2.                                                                                     |
| "Pescado" in the food filter                           | Six key foods                               | **Decision**  | SISAP has no fish; needs another source.                                                     |

## 5 · Ficha regional (`region-profile`, not started)

| Design element                                                           | Status       | Notes                                                                                |
| ------------------------------------------------------------------------ | ------------ | ------------------------------------------------------------------------------------ |
| Region, province and district selectors                                  | **Proposed** | UBIGEO list (HDX COD-AB or INEI).                                                    |
| KPIs: rain 30 days vs normal, 7-day forecast, emergencies, crops damaged | **Decision** | Open-Meteo (model) not integrated; INDECI to 30 jun 2026.                            |
| 7-day forecast strip, daily rain and temperature charts                  | **Decision** | Open-Meteo, labelled as model data.                                                  |
| "Qué produce y cómo le afecta": national share and harvest calendar      | **Decision** | MIDAGRI SIEA has no API (Power BI); the canvas itself marks these fields as pending. |
| Same table: prices and variation per crop                                | **Proposed** | Reuse `prices` (SISAP) for the region.                                               |
| Same table: risk and reason                                              | **Decision** | Same risk rule as Precios slice 3.                                                   |
| Most affected districts                                                  | **Proposed** | INDECI open data.                                                                    |
| "Recibe alertas de Piura" form (email or WhatsApp)                       | **Decision** | Collects personal data; needs a backend and a privacy decision.                      |

## Decisions needed from the developer

1. Product name in the header: Harvest Watch or "Monitor El Niño Perú".
2. Data-driven headlines: yes or no, and the rule for each screen (the eyebrow line comes with them).
3. Price risk rule (levels "Muy alto", "Alto", "Vigilar", "Estable"), used by Precios, the national
   dashboard and the region profile.
4. Where the CENEPRED scenarios live (El Niño hoy, Zonas afectadas or both), and whether to
   transcribe each scenario's level from its PDF.
5. Open-Meteo (model data) for rain and temperature: when, and for which points (capital of each
   department?).
6. Search, alerts and subscriptions: in scope or not.
7. Sources for the current emergency season (COEN PDFs), rivers (Phisis), crop production (SIEA) and
   fish prices.
8. Footer "Datos actualizados el …": store the real fetch time with each cached response first.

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
