# 0019. Manual records for sources without an API

- **Status**: Accepted
- **Date**: 2026-12-14
- **Deciders**: Developer (decision 7 in `docs/project/design-gap-inventory.md`)

## Context

The canvas shows four blocks whose sources offer no API the app can call:

| Block (screen)                                           | Source                           | Why no API                                |
| -------------------------------------------------------- | -------------------------------- | ----------------------------------------- |
| "Qué produce {región} y cómo le afecta" (Ficha regional) | MIDAGRI SIEA dashboards          | Power BI dashboards, no download endpoint |
| "Pescado" (Precios)                                      | Official fish price publications | Bulletins in PDF/HTML, no feed            |
| Current rainy season emergencies (Zonas afectadas)       | COEN daily reports               | PDF reports; INDECI open data ends 30 jun |
| "Ríos en alerta" (Zonas afectadas)                       | SENAMHI Phisis                   | Interactive platform, no documented API   |

The developer decided (2026-12-14) to use manual records, as ADR 0016 did for ENFEN.

## Decision

Each source gets a JSON record in its feature's `infrastructure/records/`, validated with Zod by a
`recorded-*-repository.server.ts` adapter that implements a domain port. The rules of ADR 0016
apply to all of them:

- Only the developer adds entries, transcribed from the official publication, in a commit
  `feat(<scope>): record <source> <date>`. **The agent never fills them.**
- Every entry keeps the link to what was transcribed and the date it was transcribed.
- An empty record is valid: the screen shows the block with the badge **"Fuente por integrar"** and
  says where the data will come from, as the canvas does.

### Formats

`region-profile/infrastructure/records/siea-crop-production.json`

```json
{
  "entries": [
    {
      "departmentCode": "20",
      "cropName": "Limón",
      "cropType": "Fruta",
      "campaign": "2025",
      "departmentProductionTonnes": 0,
      "nationalProductionTonnes": 0,
      "harvestMonths": [1, 2, 3],
      "dataUpdatedOn": "YYYY-MM-DD",
      "dashboardUrl": "https://…",
      "transcribedOn": "YYYY-MM-DD"
    }
  ]
}
```

The national share is calculated by the app from the two production figures (kind `calculated`,
source "MIDAGRI, SIEA").

`prices/infrastructure/records/fish-prices.json`

```json
{
  "entries": [
    {
      "species": "Bonito",
      "market": "…",
      "marketLevel": "wholesale",
      "pricePerKilogram": 0,
      "observedOn": "YYYY-MM-DD",
      "source": "…",
      "documentUrl": "https://…",
      "transcribedOn": "YYYY-MM-DD"
    }
  ]
}
```

The screen shows the entries of the latest `observedOn` (kind `official`).

`emergencies/infrastructure/records/coen-season-reports.json`

```json
{
  "reports": [
    {
      "reportName": "…",
      "publishedOn": "YYYY-MM-DD",
      "seasonStartedOn": "YYYY-MM-DD",
      "emergencies": 0,
      "affectedPeople": 0,
      "homelessPeople": 0,
      "deaths": 0,
      "cropHectaresAffected": 0,
      "cropHectaresLost": 0,
      "documentUrl": "https://…",
      "transcribedOn": "YYYY-MM-DD"
    }
  ]
}
```

The screen shows the latest `publishedOn` report (kind `official`, source "COEN, {reportName}").

`emergencies/infrastructure/records/river-alerts.json`

```json
{
  "alerts": [
    {
      "riverName": "…",
      "stationName": "…",
      "departmentCode": "20",
      "alertLevel": "red",
      "levelMeters": null,
      "flowCubicMetersPerSecond": null,
      "observedOn": "YYYY-MM-DD",
      "documentUrl": "https://…",
      "transcribedOn": "YYYY-MM-DD"
    }
  ]
}
```

`alertLevel` is `yellow`, `orange` or `red`, the thresholds SENAMHI publishes. The screen shows the
alerts of the latest `observedOn`, red first (kind `official`, source "SENAMHI, Phisis").

## Dependencies (if any)

None.

## Consequences

- The four blocks exist with their final layout and traceable data as soon as an entry is
  transcribed; until then they say plainly that the source is pending.
- The data is only as current as the last transcription; each block shows its date.
- Revisit each record when its source offers automated access: only the adapter changes.
