# Feature: `el-nino` — El Niño today

Folder: `app/features/el-nino/` · Route: `/el-nino` · Screen: "El Niño hoy" (screen 2 of the reference canvas).

## Purpose

Answer the first product question: **what is the state of El Niño today?** Show how warm the sea is
off Peru and in the central Pacific, how fast it is changing, how strong this event is compared with
past ones and, in a later slice, the official ENFEN alert and forecast.

Differences with the reference canvas: [design gap inventory](../project/design-gap-inventory.md).

## Slices

| Slice | Content                                                                                                                    | Sources         | Status |
| ----- | -------------------------------------------------------------------------------------------------------------------------- | --------------- | ------ |
| 1     | Latest weekly anomaly (Niño 1+2, Niño 3.4) with weekly change; weekly anomaly chart for the year; ONI peaks of past events | NOAA CPC        | Done   |
| 2     | ENFEN official status, magnitude and forecast timeline; alert banner in the app shell                                      | ENFEN (manual)  | Done   |
| 3     | Zones at risk from rain today and in the next days (CENEPRED risk scenarios)                                               | CENEPRED SIGRID | Done   |

## Slice 2: source access (2026-12-13)

- `enfen.imarpe.gob.pe/comunicados/` now answers automated requests with a Cloudflare challenge
  (HTTP 403, "Just a moment..."). The server cannot read it, and the challenge must not be bypassed.
- gob.pe publishes some communiqués as HTML (`/institucion/imarpe/informes-publicaciones/…`, with
  "Estado de sistema de alerta: …" in the text), but the latest there is N.° 01-2026 (15 Jan 2026);
  the current one is N.° 21-2026 (30 Nov 2026).
- The ICEN file listed by IGP in 2014 (`met.igp.gob.pe/datos/icen.txt`) answers 404.
- Decision 2026-12-13 (developer): **manual record** of each communiqué, ADR 0016.

### Manual record format

`app/features/el-nino/infrastructure/records/enfen-communiques.json`:

```json
{
  "communiques": [
    {
      "number": 21,
      "year": 2026,
      "publishedOn": "2026-11-30",
      "alertStatus": "alerta-el-nino-costero",
      "magnitudeOutlook": [
        { "from": "2026-12", "until": "2027-02", "magnitude": "extraordinaria" }
      ],
      "nextCommuniqueOn": "2026-12-14",
      "documentUrl": "https://enfen.imarpe.gob.pe/download/…",
      "transcribedOn": "2026-12-13"
    }
  ]
}
```

(The values above only show the shape; copy each field from the official PDF.)

- `alertStatus`: `no-activo`, `vigilancia-el-nino-costero`, `alerta-el-nino-costero`,
  `vigilancia-la-nina-costera`, `alerta-la-nina-costera`.
- `magnitude`: `debil`, `moderada`, `fuerte`, `extraordinaria`; periods as `YYYY-MM`, in order.
- `nextCommuniqueOn` may be `null` when the communiqué does not announce it.

### Built (slice 2)

- `getEnfenStatus` (use case): latest recorded communiqué, or `not-recorded`; `isPossiblyOutdated`
  once today is after `nextCommuniqueOn` (or more than 16 days after `publishedOn`).
- `createRecordedEnfenCommuniqueRepository`: validates the record with Zod (known statuses and
  magnitudes, real dates, periods in order, `https` document, transcription not before publication);
  a bad record becomes `InvalidSourcePayloadError("ENFEN")` and the screen shows its own notice.
- `getEnfenStatus` also gives `currentMagnitude` (`findCurrentMagnitude`) and `expectedEnd`
  (`findExpectedEnd`: the last month the magnitude outlook covers).
- Since 2026-12-13 the status is the first tile of `ElNinoKeyFigures` ("Estado oficial del ENFEN":
  icon + "Alerta"/"Vigilancia"/"No activo", "{evento}: magnitud {m} hasta {mes año}.", magnitude
  chip, next communiqué or the "may be outdated" notice, `SourceTag`). With no record: "Todavía no
  se ha registrado un comunicado del ENFEN." The outlook is `EnfenForecastTimeline` ("Pronóstico
  oficial del ENFEN", beside the weekly chart): one item per period with a magnitude chip
  (extraordinaria critical, fuerte serious, moderada and débil warning), link to the official PDF,
  `SourceTag` and "Transcrito del documento oficial el …"; hidden without a recorded outlook. The
  "Duración prevista" tile shows `expectedEnd` ("Último mes del pronóstico de magnitud del ENFEN.").
- The record file starts empty: the developer adds N.° 21-2026 (or the next one) from the PDF.
- `getEnfenAlertNotice` + `EnfenAlertBanner`: on every screen (root `loader`, `AppShell` notice slot,
  ADR 0017) while the status is a watch or an alert; nothing when "no activo", not recorded, or the
  record cannot be read (it never breaks a screen). Status in words + icon, current magnitude
  ("magnitud extraordinaria hasta febrero 2027", from `findCurrentMagnitude`: the period that holds
  this month, extended over the following contiguous periods with the same magnitude), communiqué
  number and date, "may be outdated" note, "Próximo comunicado: {fecha}" (left out once the
  communiqué may be outdated), link "Ver detalles" to `/el-nino`.

## Slice 3: source access (2026-12-13)

Decision (developer, 2026-12-13): the "impact by zone" block uses the official **CENEPRED risk
scenarios** published in SIGRID, not the typical El Niño Costero pattern from the research notes.

- `GET https://sigrid.cenepred.gob.pe/sigridv3/escenario-aviso/data-lluvia` answers JSON
  `{ draw, recordsTotal, recordsFiltered, data: [...] }`. Checked on 2026-12-13: HTTP 200, 869 rows,
  not sorted.
- Each row: `id` (text digits), `inicio_vigencia` and `fin_vigencia` (`YYYY-MM-DD HH:MM:SS`, Peru
  time), `ambito` (upper-case zone, e.g. "COSTA CENTRO Y SUR"), `id_documento`, `fuente` (internal
  number, not shown).
- The row has no district list: the detail is in the scenario PDF,
  `https://sigrid.cenepred.gob.pe/sigridv3/documento/{id_documento}/descargar` (redirects to the
  file; e.g. 23794 is "Estudio de escenario de riesgo ante el pronóstico de llovizna en la costa
  centro y sur del 12 al 14 de diciembre del 2026").
- Scenarios valid on 2026-12-13: 1158 "COSTA NORTE Y SIERRA NORTE Y CENTRO" and 1159 "COSTA CENTRO
  Y SUR" (12–14 dic 2026). Already published for later: 1160 "COSTA Y SIERRA NORTE Y CENTRO"
  (15–17 dic 2026).
- 8 historical rows have an impossible validity: id 74 ends "82019-07-18 06:00:31" (a typo), and
  ids 120, 130, 427, 539, 654, 713 and 960 end before they start. 861 rows are valid.
- Some `ambito` values carry extra spaces or lower case (" SIERRA NORTE", "COSTA Y SIERRA",
  "selva"): the adapter trims, collapses spaces and upper-cases them.

### Decisions

- Show the scenarios **valid today** (`inicio_vigencia` date ≤ today ≤ `fin_vigencia` date) and the
  ones **already published for later days**, each with its zone, validity and a link to its PDF.
  Districts are not listed: they are only in the PDF.
- A row that fails validation is skipped, so one historical typo does not hide today's scenarios.
  The whole payload is rejected (`InvalidSourcePayloadError`) only when its shape is wrong or no row
  is valid.
- Provenance: source "CENEPRED, SIGRID", kind `official`, observed at the latest `inicio_vigencia`,
  retrieved today. The JSON goes through the same 6-hour server cache as the NOAA files (ADR 0015).
- These scenarios follow SENAMHI rain forecasts; they are not El Niño forecasts. The card says so.

### Built (slice 3)

- `getRainRiskScenarios` (use case): scenarios valid today and those published for later days,
  sorted by start date.
- `createSigridRainRiskScenarioRepository`: reads the SIGRID list through the 6-hour cache, skips
  invalid rows, tidies zone names, builds the PDF link; fixture
  `__fixtures__/sigrid-escenario-aviso-data-lluvia.json` (recorded 2026-12-13, ignored by Prettier).
- `RainRiskScenariosCard`, second block of `/el-nino` (after the key figures): "Vigentes hoy" and
  "Próximos" lists with zone, validity and "Ver escenario (PDF)" (accessible name includes the zone),
  the note that these are not El Niño forecasts, and `SourceTag`. With nothing valid today: "Hoy no
  hay escenarios de riesgo por lluvias vigentes." If SIGRID fails, only this block shows a notice.

## Data sources (slice 1)

| Data                                   | Source   | Access                                         | Format                                           | Kind       | Frequency |
| -------------------------------------- | -------- | ---------------------------------------------- | ------------------------------------------------ | ---------- | --------- |
| Weekly sea surface temperature anomaly | NOAA CPC | `cpc.ncep.noaa.gov/data/indices/wksst9120.for` | Fixed-width text, base period 1991–2020          | official   | Weekly    |
| Oceanic Niño Index (ONI)               | NOAA CPC | `cpc.ncep.noaa.gov/data/indices/oni.ascii.txt` | Whitespace-separated text (`SEAS YR TOTAL ANOM`) | official   | Monthly   |
| Peak ONI of each El Niño event         | —        | Derived from the ONI series                    | —                                                | calculated | Monthly   |

Format notes:

- `wksst9120.for`: four header lines, then one row per week centered on a Wednesday
  (`02DEC2026`). Each region has `SST` and `SSTA`; a negative anomaly is glued to the SST
  (`20.6-0.1`), so the row is parsed with a regular expression, not by splitting on spaces.
- `oni.ascii.txt`: one row per overlapping 3-month season (`DJF`, `JFM` … `NDJ`) and year; the
  season is dated by its middle month.
- An El Niño event follows NOAA's definition: ONI at or above +0.5 °C for at least five consecutive
  overlapping seasons, comparing the ONI **rounded to 0.1 °C** (as NOAA's episode table does, so
  +0.46 counts and +0.44 does not). Its peak is the highest two-decimal ONI in that run.
  Checked on 2026-12-13: the 246 warm seasons found match the red cells of NOAA's ONI table (ERSSTv6).

## Domain

Shared (`app/shared/domain`):

- `CalendarDate` — a day without time zone (`YYYY-MM-DD`); weekly and monthly data are dated by day.
- `DataProvenance` — source, reference date and kind (`official`, `model`, `calculated`) carried by
  every figure; tells whether the data is stale for a given maximum age.

Feature (`app/features/el-nino/domain`):

- `NinoRegion` (`nino-1-2`, `nino-3-4`), `WeeklySeaSurfaceAnomaly`, `OceanicNinoIndexSeason`.
- `summarizeLatestWeek` — latest anomaly of a region and its change from the previous week (0.1 °C);
  no change when the previous week is missing.
- `findElNinoEvents` — El Niño events in an ONI series (chronological input), with first, last and
  peak season and whether the event is ongoing.

## Use cases

Built with `make<UseCase>({ ports })` factories; `composition.server.ts` wires them to the adapters.

| Use case                      | Input                     | Returns                                                                                                                                   |
| ----------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `getLatestOceanAnomalies`     | `today`                   | Latest week of Niño 1+2 and Niño 3.4 (anomaly, change vs previous week and vs the week 28 days before), provenance, `isStale` (> 14 days) |
| `getWeeklyOceanAnomalySeries` | `year`                    | One chronological series per region for that year, provenance                                                                             |
| `getStrongestElNinoEvents`    | `strongestPastEventCount` | Strongest past events by peak ONI plus the ongoing one, oldest first; provenance kind `calculated`                                        |

## Ports and adapters

| Port                                | Method                   | Adapter                                                 | Notes                                              |
| ----------------------------------- | ------------------------ | ------------------------------------------------------- | -------------------------------------------------- |
| `WeeklySeaSurfaceAnomalyRepository` | `fetchWeeklyAnomalies()` | `NoaaWeeklySeaSurfaceAnomalyRepository` (`*.server.ts`) | Parses `wksst9120.for`; fixture recorded from NOAA |
| `OceanicNinoIndexRepository`        | `fetchSeasons()`         | `NoaaOceanicNinoIndexRepository` (`*.server.ts`)        | Parses `oni.ascii.txt`; fixture recorded from NOAA |

Each method returns the data together with its `DataProvenance`; the adapter knows the source.

- Adapters live in `infrastructure/adapters/*.server.ts` and receive an `HttpClient` and a `Clock`.
- Readers in `infrastructure/mappers` turn the text into domain objects; each row is validated with a
  Zod schema in `infrastructure/schemas` (value ranges, ISO date, known season code). A row that
  cannot be read rejects the whole file with `InvalidSourcePayloadError` (`source: "NOAA CPC"`).
- `observedAt`: weekly file → latest week center; ONI → last day of the latest season (a season is
  labelled by the year of its middle month, so `NDJ 2025` ends on 2026-01-31).
- Fixtures: the full files recorded from NOAA on 2026-12-13 (`__fixtures__/wksst9120.for`,
  2 362 weeks; `__fixtures__/oni.ascii.txt`, 922 seasons).

## Screen (slice 1)

KPI cards for Niño 1+2 and Niño 3.4 (value, unit, weekly change, source and date), the weekly anomaly
line chart (Niño 1+2 orange, Niño 3.4 blue, reference line at 0 °C only), and the ONI peak comparison
bars. Every block states source, period and data kind.

Built so far (route `/el-nino`, section "El Niño hoy" in the header):

- NOAA files go through `createCachedHttpClient` (6 hours, ADR 0015): one download per file
  every 6 hours, shared by the three use cases.
- `routes/el-nino.tsx` loader → `getElNinoToday()` from `composition.server.ts` (NOAA
  weekly adapter, fetch HTTP client, Peru clock) → `ElNinoTodayPage` from the feature's `index.ts`.
- `ElNinoKeyFigures` (organism, "Indicadores clave"): ENFEN status tile, one tile per Niño region
  with the anomaly (`+6,4 °C`), the area, the weekly change in words (`+0,5 °C frente a la semana
anterior`, or `Sin dato de la semana anterior`), the week center and its own `SourceTag`, then
  "Duración prevista". When the NOAA data is older than 14 days a `role="status"` notice with an
  icon says NOAA has not published a newer week. Page order: key figures, CENEPRED zones, weekly
  chart with the forecast timeline beside it, ONI peaks.
- `WeeklyAnomalyChart` (organism): weekly anomaly of the current year (Peru clock) for both regions;
  hand-drawn SVG lines (2 px) over a 0 °C reference, y ticks every 1 °C (2 °C when the range is wider
  than 8 °C), month labels, end dots with direct labels (name + value) pushed apart when close, a
  legend, `role="img"` with a sentence per region, a table of every week behind "Ver los datos en
  tabla", and a `SourceTag` with the period (`7 ene – 2 dic 2026`). With no week published yet for the
  year it says so instead of drawing an empty chart.
- Decision 2026-12-13 (developer): **no +3.0 °C reference line**. ENFEN's thresholds apply to the
  ICEN (3-month mean of Niño 1+2), not to weekly values; the ICEN comes with slice 2.
- Week explorer on the chart: a `role="slider"` layer ("Semana mostrada") over the plot. It starts at
  the latest week; pointer or touch picks the nearest week, arrows / Home / End move it with the
  keyboard, and `aria-valuetext` reads the week and both values. While it has focus or the pointer
  is over it, a crosshair, dots and a tooltip show the week. Its state lives in the `WeekExplorer`
  leaf, so the lines and axes do not re-render on hover.
- `ElNinoPeakBars` (organism): the 4 strongest past events plus the ongoing one, in chronological
  order. Each bar shows the peak ONI with one decimal (as NOAA's table), the months of the peak and
  the duration in months (an ONI season is labelled by its middle month, so DJF 1983 is
  `dic 1982 – feb 1983`); the ongoing event says "En curso", "Pico hasta ahora" and "Desde …".
  Every value is printed, so the bars need no tooltip. Source kind is `calculated`.
- `getElNinoToday` (use case) runs the three reads at once and turns each failure into an
  `unavailable` block, so one source down never hides the others. The page shows an
  `UnavailableDataNotice` with the block title: "No pudimos obtener los datos de NOAA. Vuelve a
  intentarlo en unos minutos." The loader calls only `getElNinoToday()`.

## Open questions

- Staleness limit for ONI: proposed 45 days (weekly data uses 14 days).
- **RONI is now NOAA's official index.** Per NWS Public Information Statement 26-05, the Relative
  Oceanic Niño Index (RONI) is used for official ENSO monitoring; the ONI table (now ERSSTv6) is kept
  for historical purposes. Decide whether the comparison uses ONI, RONI or both.
  Decision 2026-12-13 (developer): the peak comparison uses the **ONI**; RONI may be added later.
- Caching of NOAA files: decided in ADR 0015 (in-memory, 6 hours).

## Four-week change of the weekly anomaly (2026-12-15)

The canvas shows "+2,4 °C desde agosto" on the Niño 1+2 tile. A fixed month is arbitrary, so the
developer chose a moving window: `summarizeLatestWeek` adds `changeFromFourWeeksAgo` (the change from
the week centred exactly 28 days before, with that week; `null` when NOAA has no such week). The Niño
1+2 and Niño 3.4 tiles show "+1,0 °C en 4 semanas (desde el 11 nov 2026)" or "Sin dato de hace 4
semanas", under the weekly change.

Real data, 2026-12-15 (NOAA CPC `wksst9120.for`): week of 9 Dec, Niño 1+2 +6,4 °C against +5,4 °C on
11 Nov (+1,0 °C); Niño 3.4 +3,6 °C against +3,2 °C (+0,4 °C).
