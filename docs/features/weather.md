# Feature: weather

## Purpose

Rain and temperature at the capital of each of the 25 departments, from Open-Meteo, so the national
dashboard, the region map and the region profile can say where it rains more than usual and what is
expected in the next days. Every figure is **model data** ("Modelo (estimación)"): ERA5 reanalysis
for the past days and the Open-Meteo forecast models for the next ones.

## Developer decisions (2026-12-14)

- Decision 5: Open-Meteo, one point per department capital; rain over 30 days against the 1991–2020
  normal, and a 7-day forecast.
- The app is **non-commercial**, so it uses the free Open-Meteo plan (no key). Attribution: the
  footer lists "Open-Meteo (CC BY 4.0)"; the normals record carries the ERA5 / Copernicus credit.
- The 1991–2020 normal is **generated once into a record** (see below), not computed live.

## Why the normal is a record

Open-Meteo weighs each request by locations and days (a request longer than 14 days counts as
several calls). The normal of one 30-day window for 25 capitals over 30 years costs about 1 600
weighted calls, and the free plan allows 600 a minute, 5 000 an hour and 10 000 a day. Computing it
live answered HTTP 429 "Minutely API request limit exceeded" on 2026-12-14.

`docs/research/generate_rainfall_normals.py` downloads ERA5 daily precipitation 1991–2020 for each
capital, one year per request, every 20 s, and waits when Open-Meteo asks it to (about 19 600
weighted calls over two days). It writes the average rain of each day of the year per capital to
`app/features/weather/infrastructure/records/rainfall-normals-1991-2020.json`. While the record is
empty (`"generatedOn": null`), the app shows the rain without the comparison.

## Data

| Data                  | Source                                                                     | Kind                  | Cache |
| --------------------- | -------------------------------------------------------------------------- | --------------------- | ----- |
| Daily rain, past days | `archive-api.open-meteo.com/v1/archive`, `models=era5`, 25 capitals        | model                 | 24 h  |
| 7-day forecast        | `api.open-meteo.com/v1/forecast`: rain, max probability, max and min temp. | model                 | 3 h   |
| Normal 1991–2020      | Record generated from ERA5                                                 | calculated from model | —     |
| Capitals' coordinates | GeoNames through the Open-Meteo geocoding API (PPLA / PPLC), 2026-12-14    | reference             | —     |

ERA5 arrives with about 6 days of delay: the 30-day window ends on the last day with data for every
capital (7 dic 2026 on 2026-12-14), and the screen says so. Lima and Callao fall in the same 0,25°
ERA5 cell, so their rain is the same.

## Use cases

- `getDepartmentRainfall({ today })`: one ERA5 request for the 45 days before today; the last
  30 days with data per capital; the recorded normal of the same dates; how many times the normal
  fell. Unavailable on any error.
- `getDepartmentForecast()`: the next 7 days per capital and the total rain.

## Screens

- National dashboard, key figure "Lluvia en {capital} · últimos 30 días": the capital with the most
  rain against its normal (with the normal) or in millimetres (without it).

## Built (2026-12-14)

- Domain: `DEPARTMENT_CAPITALS`, `sumRainfallBetween`, `sumNormalRainfallBetween`,
  `findLastDayWithRainfall`, `calculateMultipleOfNormal`; shared `addDaysToDate`, `moveDateToYear`.
- Adapters: `open-meteo-daily-rainfall-repository`, `open-meteo-daily-weather-forecast-repository`,
  `recorded-rainfall-normal-repository`; fixtures recorded from the real API on 2026-12-14.
- Real data, 2026-12-14: 8 nov – 7 dic 2026, Piura 340,5 mm, Tumbes 407,3 mm, Cajamarca 585,9 mm,
  Lima 22,8 mm; forecast Piura 14–20 dic 230,2 mm.

## Rain day by day (2026-12-14)

- `getDepartmentRainfall` now also returns `days` (the daily ERA5 values of the 30-day window) for
  each capital; the request and the cache are the same.
- `DailyRainfallChart` (Ficha regional): one bar per day from the first day of the window to the
  last forecast day. Observed ERA5 days, the days ERA5 does not cover yet ("Sin dato", about 6 days),
  today and the forecast each have their own token (`--rain-observed`, `--rain-today`,
  `--rain-forecast`, values from `docs/design-system/data-visualization.md`) and are named in the
  legend; hover shows the value; the same values are in a table. Dashed line: the 1991–2020 normal
  per day (window normal / 30) once the normals record exists.
- Real data, Piura, 2026-12-14: 4 dic 23,5, 5 dic 98,7 (wettest), 6 dic 23,4, 7 dic 8,2 mm — the same
  as the ERA5 archive; 8–13 dic "Sin dato"; forecast 14–20 dic.
- Not built: the temperature chart (needs ERA5 daily temperatures in the reanalysis request).

## Reference changed to the 2020–2025 average (2026-12-14)

The developer asked for a shorter reference than 1991–2020 (the 30-year download was at 99 of 750
requests and would end the next day because of the daily limit). "Only 2026" cannot be a reference:
the measured 30 days are already in 2026. The developer chose the **2020–2025 average** of the same
dates.

- With 6 years it is not a climate normal (WMO uses 30 years), so the screens say **"promedio
  2020–2025"** and "veces el promedio", never "normal". The data kind stays `calculated`.
- 2023 had a coastal El Niño; it raises the average of the north coast, so a multiple of the average
  there understates how unusual the rain is against a long-term normal.
- `docs/research/generate_rainfall_normals.py` now takes `--first-year` and `--last-year` and asks for
  the whole period in **one request per capital** (about 157 weighted calls each; 25 requests, one
  every 20 s). The record is `infrastructure/records/rainfall-average-2020-2025.json` (keys unchanged:
  `dailyNormalMillimeters` holds the daily average of the period).
- The code keeps its internal names (`normalRainfallMillimeters`, `RainfallNormalRepository`): the
  period comes from the record and every label is built from it.
- Real data, 2026-12-14 (window 8 nov – 7 dic): Piura 340,5 mm against an average of 13,8 mm (24,7
  times); Tumbes 407,3 vs 8,1 mm (50,2 times, the tile of the national dashboard); Cajamarca 585,9 vs
  276,1 mm (2,1 times); Lima 22,8 vs 7,0 mm. Spot check: Piura 5 dic 2020 is 14,3 mm in the record
  and in a new ERA5 request.
- The average has its own source tag wherever it is shown (`RainfallAverageSourceTag`): "Fuente:
  Open-Meteo, ERA5 · 2020–2025 · Calculado por Harvest Watch".

## Temperature day by day (2026-12-14)

- Port `DailyTemperatureRepository`, adapter `open-meteo-daily-temperature-repository.server.ts`:
  ERA5 `temperature_2m_max` and `temperature_2m_min` of the 25 capitals in one request (Lima time),
  cached 24 h with the rain reanalysis client. Fixture recorded from the real API on 2026-12-14
  (`open-meteo-era5-temperature-2026-10-30-2026-12-13.json`). Kind `model`, dated by the last day
  with both values.
- Use case `getDepartmentTemperatures`: the last 30 days with ERA5 data (same 45-day look-back and
  30-day window as the rain).
- `DailyTemperatureChart` ("Temperatura día a día", region profile, after "Lluvia día a día"):
  highest (`chart-2`, orange) and lowest (`chart-1`, blue) temperature as 2 px lines; observed days
  solid, the 7-day forecast dashed, days without data break the line; axis every 5 °C; "Hoy" marks
  the first forecast day. The highest maximum and the lowest minimum are written out, with
  "(pronóstico)" when they fall on a forecast day, so values do not rely on the orange line (below
  3:1 on white). Hover shows each day; "Ver los datos en tabla" lists them all. Two source tags (ERA5
  and the forecast).
- Not shown: the canvas line "Máxima normal para la época". It would need a temperature average
  record like the rain one; not built without the developer's decision.
- Day helpers shared by both daily charts: `presentation/components/chart-days.ts`.
- Real data, 2026-12-14 (window 8 nov – 7 dic, forecast 14–20 dic): Piura 8 nov 34,2 / 25,3 °C,
  hottest day 14 nov at 35 °C (ERA5, same as a direct request), lowest 24,3 °C on 20 dic
  (forecast, same as Open-Meteo); Cusco today 19,8 / 8,5 °C, hottest 26,4 °C on 17 nov. Seen in
  light and dark mode and at 375 px.
