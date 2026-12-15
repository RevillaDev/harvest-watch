# Data sources

Validated on 2026-12-12 with `docs/research/validate_data_sources.py` (14/14 automatable sources responded).

Kinds: **official** = published by the responsible institution · **model** = model or satellite
estimate, not a measurement · **calculated** = derived by Harvest Watch from other figures.

| Domain                       | Source             | Endpoint / access                                                                                          | Format                                  | Kind                           | Frequency       | Notes                                                                                                                                               |
| ---------------------------- | ------------------ | ---------------------------------------------------------------------------------------------------------- | --------------------------------------- | ------------------------------ | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| El Niño status               | ENFEN              | `enfen.imarpe.gob.pe/comunicados/`                                                                         | HTML → PDF                              | official                       | biweekly        | Official alert and magnitude                                                                                                                        |
| Ocean anomaly                | NOAA CPC           | `cpc.ncep.noaa.gov/data/indices/wksst9120.for`                                                             | fixed-width text                        | official                       | weekly          | Niño 1+2, 3.4; values can be glued (`24.5-0.9`), parse with regex                                                                                   |
| ONI                          | NOAA CPC           | `cpc.ncep.noaa.gov/data/indices/oni.ascii.txt`                                                             | text                                    | official                       | monthly         | Since NWS PNS 26-05, RONI is the official ENSO index; ONI kept for history                                                                          |
| Weather forecast and history | Open-Meteo         | `api.open-meteo.com/v1/forecast`, `archive-api.open-meteo.com/v1/archive` (`models=era5`)                  | JSON, no key, many coordinates per call | **model**                      | daily           | 25 department capitals; free plan is non-commercial, CC BY 4.0; requests weighted by locations × days/14. Used by `weather`                         |
| Weather (satellite)          | NASA POWER         | `power.larc.nasa.gov/api/temporal/daily/point`                                                             | JSON                                    | model                          | daily           | Backup                                                                                                                                              |
| Weather stations             | SENAMHI            | station list embedded in `senamhi.gob.pe/mapas/mapa-estaciones-2/`                                         | JSON in HTML                            | official                       | —               | 988 stations; per-station data by web form, no automated endpoint validated                                                                         |
| Risk scenarios               | CENEPRED SIGRID    | `sigrid.cenepred.gob.pe/sigridv3/escenario-aviso/data-lluvia`; PDF at `/sigridv3/documento/{id}/descargar` | JSON + PDF                              | official                       | per warning     |                                                                                                                                                     |
| Emergencies                  | INDECI (open data) | `datosabiertos.gob.pe/sites/default/files/BD_2026_Semestre_I.csv`, `BD_2003-2025_EMERGENCIAS.csv`          | CSV `;` latin-1 (no charset declared)   | official                       | per semester    | Has UBIGEO and crop hectares; **lags** (to 2026-06-30). Used by `emergencies`                                                                       |
| Regional food prices         | MIDAGRI SISAP v2   | `sistemas.midagri.gob.pe/sisap/portal2/ciudades/resumenes/filtrar?...`                                     | HTML table                              | official (unofficial endpoint) | daily / monthly | 25 regions + 3 cities, 45 products; consult at most daily                                                                                           |
| Lima wholesale prices        | MIDAGRI FrutiData  | `frutidata.agromercado.gob.pe/api/productos`, `/api/public/cultivos/{slug}`                                | JSON                                    | official (unofficial endpoint) | daily           | Used by `prices` (potato chart). Dates `DD/MM/YY` or `DD/MM/YYYY`; prices like `.93`; 12 Feb 2026 mislabelled `12/12/26` (see `features/prices.md`) |
| Inflation                    | BCRP               | `estadisticas.bcrp.gob.pe/estadisticas/series/api/{codes}/json/{from}/{to}`                                | JSON                                    | official                       | monthly         | `values` follow `config.series` order. See the note below (2026-12-14)                                                                              |
| Boundaries                   | HDX COD-AB Peru    | `data.humdata.org/api/3/action/package_show?id=cod-ab-per`                                                 | GeoJSON / SHP                           | official                       | occasional      | District polygons with UBIGEO                                                                                                                       |
| UBIGEO list                  | INEI (open data)   | `inei.gob.pe/media/DATOS_ABIERTOS/UBIGEOS/UBIGEOS_2022_1891_distritos.zip`                                 | zip with a `;` CSV, latin-1             | official                       | per edition     | 1 891 districts, 196 provinces. Generated record (ADR 0020). Used by `region-profile`. HDX answers 403 to scripts (2026-12-14)                      |
| Crop production              | MIDAGRI SIEA       | Power BI dashboards                                                                                        | manual export                           | official                       | monthly         | No API; Cusco has an open CSV                                                                                                                       |

BCRP, checked 2026-12-14: the API answers JSON as `text/html; charset=UTF-8`, months as
`Nov.2026`, values as strings (`"n.d."` when missing). Two problems seen from a script: one answer
had the JSON followed by an HTML PHP notice ("Undefined offset: 1"), and after four requests in a
row the server answered a 155-byte HTML bot check instead of data. The adapter rejects both; the
bot check is not bypassed. The notice comes from User-Agents without "/": the app names itself
`HarvestWatch/1.0`. Developer decision: read it with a 24 h cache.

SISAP codes: products `0104` potato, `0401` rice, `0611` lemon, `0212` onion, `0228` tomato,
`0629` plantain, `0105` cassava, `0403` corn, `0405` quinoa. Regions: department UBIGEO + `0000`
(e.g. `200000` Piura); own city codes `030201` Andahuaylas, `060401` Chota, `060801` Jaén.

## Known gaps

- No automated SENAMHI station observations → weather is model data until solved.
- INDECI daily reports (COEN) are PDF only; open data lags a semester.
- National crop production by district needs a manual load or a transparency request (Ley 27806).
- SISAP and FrutiData are internal endpoints: ask MIDAGRI for formal access before public launch.
