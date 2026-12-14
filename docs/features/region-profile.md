# Feature: region-profile ("Ficha regional")

## Purpose

One screen per department that answers "how is my region doing": rain against the normal, the
forecast, the emergencies registered by INDECI, food prices with their risk of rising, and the
districts with the most affected people.

Route: `/ficha-regional?region=<UBIGEO department code>` (Lima when the code is missing or unknown).

## Data sources

The feature owns no adapter. It composes other features through their public API:

| Block                                     | Feature       | Source                      | Kind                  |
| ----------------------------------------- | ------------- | --------------------------- | --------------------- |
| Lluvia últimos 30 días, Pronóstico 7 días | `weather`     | Open-Meteo (ERA5, forecast) | model / calculated    |
| Pronóstico de los próximos 7 días         | `weather`     | Open-Meteo                  | model                 |
| Emergencias, Cultivos dañados             | `emergencies` | INDECI open data            | calculated            |
| Precios en {región}                       | `prices`      | MIDAGRI SISAP               | official / calculated |
| Distritos más afectados                   | `emergencies` | INDECI open data            | calculated            |

## Domain

`ProfileRegion` (`domain/value-objects/profile-region.ts`): the 25 departments with their UBIGEO code
(`"01"`–`"25"`) and the SISAP region code (`"<code>0000"`).

## Use cases used

- `weather`: `getDepartmentRainfall`, `getDepartmentForecast` (one capital per department).
- `emergencies`: `getRegionEmergencies({ departmentCode })` — records whose district UBIGEO starts with
  the department code, from the latest INDECI file; the districts are sorted by affected people.
- `prices`: `getPricesScreen({ regionCode })`.

## Screen

- Eyebrow "Ficha regional · Perú › {región}"; headline "{región}: N mm de lluvia en 30 días, donde lo
  normal son M" (without the normal part while there is no normal; the region name alone without rain).
- Region selector (GET form, URL state).
- Four key figures, the 7-day strip, the regional price table with risk, the most affected districts.
- Each block fails on its own with its unavailable notice.
- Daily rain and daily temperature charts of the capital (2026-12-14, see `weather.md`).

## Not built yet

- Province and district selectors (need a UBIGEO list source).
- "Recibe alertas de {región}" (alerts ADR).

## Manual record: SIEA production (2026-12-14)

ADR 0019. `infrastructure/records/siea-crop-production.json`, validated by
`recorded-crop-production-repository.server.ts` (the department cannot produce more than the
country; months 1–12). `getRegionCropProduction({ departmentCode })` calculates the national share
from the two production figures (kind `calculated`, source "MIDAGRI, SIEA") and sorts by it. Block
"Qué produce {región}"; empty today, so it shows "Fuente por integrar". Only the developer adds
entries.
