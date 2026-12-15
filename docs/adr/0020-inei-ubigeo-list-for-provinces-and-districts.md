# 0020. INEI UBIGEO list for the province and district selectors

- **Status**: Accepted
- **Date**: 2026-12-14
- **Deciders**: The developer delegated the choice to the agent ("tú mismo eres", 2026-12-14)

## Context

The canvas region profile has "Provincia" and "Distrito" selectors next to "Región", and its search
reads "Buscar región, distrito o alimento". The app knows the 25 departments only; it needs the
official list of provinces and districts with their UBIGEO codes.

## Options considered

1. **HDX COD-AB Peru** (listed in `data-sources.md`): boundaries with UBIGEO. Its API answers
   403 to automated requests (2026-12-14), and the polygons are far more than a list needs.
2. **INEI "Ubigeos (Códigos de Ubicación Geográfica)"** on the national open data portal:
   `UBIGEOS_2022_1891_distritos.zip` (a `;` CSV in latin-1 inside a zip, 1 891 districts, 196
   provinces, 25 departments, published 6 Sep 2023). INEI assigns UBIGEO codes, so it is the
   authority. Names are upper case and almost all without accents ("VEINTISEIS DE OCTUBRE"; Ñ is kept, and one name has Á: "VIZCATÁN DEL ENE").
3. **Districts found in the INDECI emergencies**: only the districts with an emergency, so the
   list would be incomplete.

## Decision

Option 2, as a **generated record**, like the rainfall average (`generate_rainfall_normals.py`):

- `docs/research/generate_ubigeo_record.py` downloads the INEI zip (one request), keeps the rows
  with a 6-digit code, checks 1 891 districts, 196 provinces and 25 departments, and writes
  `app/features/region-profile/infrastructure/records/inei-ubigeo-2022.json` with the source URL,
  the publication date (`Last-Modified`) and the retrieval date.
- A `recorded-ubigeo-place-repository.server.ts` validates the record with Zod. Provenance:
  "INEI, Ubigeos 2022", observed on the publication date, kind `official`.
- Names are stored as INEI publishes them. The screen writes them in title case with Spanish
  connectors in lower case ("Veintiseis de Octubre"); it never adds accents, which would be a guess.
- The record is regenerated when INEI publishes a new edition (a new district is created by law).

What the selectors change (agent decision within the delegation): province and district narrow
the **INDECI emergencies** (figures and most affected districts), because each record has its
district UBIGEO. Weather stays at the department capital and prices at the SISAP region; the screen
says so. Districts in the header search are a later slice.

## Consequences

- No runtime request and no new dependency; no zip parsing in the app.
- The list can lag a new district until the record is regenerated; the screen shows the edition.
- A wrong code in the address (`?provincia=` not in the region, `?distrito=` not in the province)
  is ignored, so the page falls back to the region or the province.
