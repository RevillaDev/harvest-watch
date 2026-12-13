# Architecture overview

Decision record: [ADR 0002](../adr/0002-hexagonal-clean-atomic-architecture.md).

## Runtime shape

- **React Router v8, Framework Mode, SSR enabled** (`react-router.config.ts`).
- A request hits a route module in `app/routes/`. Its `loader` (server) calls a feature use case
  through the feature's composition root. The use case talks to ports; adapters fetch and validate
  external data. The route component renders the feature's page with the loader data.

```
Browser ──► app/routes/prices.tsx
              │ loader()  (server)
              ▼
         features/prices/composition.server.ts      ← wires adapters into use cases
              │
              ▼
         application/use-cases/get-prices-screen.ts → get-regional-prices.ts
              │ depends on
              ▼
         domain/ports/regional-price-repository.ts  (interface)
              ▲ implemented by
              │
         infrastructure/adapters/sisap-regional-price-repository.server.ts
              │ fetch + Zod schema + mapper
              ▼
         MIDAGRI SISAP
```

## Layers inside a feature

| Layer            | Contains                                        | May import                                      | Must not import                                    |
| ---------------- | ----------------------------------------------- | ----------------------------------------------- | -------------------------------------------------- |
| `domain`         | entities, value objects, domain services, ports | `shared/domain`                                 | React, React Router, fetch, adapters, `Date.now()` |
| `application`    | use cases, DTOs                                 | `domain`, `shared/domain`, `shared/application` | infrastructure, presentation                       |
| `infrastructure` | adapters, schemas, mappers                      | `domain`, `application`, `shared/*`             | presentation                                       |
| `presentation`   | atoms → pages, UI hooks                         | `application` types, `shared/ui`, `shared/lib`  | adapters, fetch                                    |

## Planned features (from the screen designs)

| Feature folder       | Screen                                                                  | Main sources                              |
| -------------------- | ----------------------------------------------------------------------- | ----------------------------------------- |
| `national-dashboard` | National overview, region map, risk table, latest events                | all, aggregated                           |
| `el-nino`            | Ocean anomaly, ENFEN status and forecast, historical comparison         | NOAA CPC, ENFEN                           |
| `emergencies`        | Risk scenarios, emergencies by region and district                      | CENEPRED SIGRID, INDECI                   |
| `prices`             | Food prices by product and region                                       | MIDAGRI SISAP, FrutiData, BCRP            |
| `region-profile`     | One region/province/district: weather, emergencies, crops, local prices | Open-Meteo / SENAMHI, INDECI, SISAP, SIEA |

Shared domain concepts (`app/shared/domain`): `Ubigeo` (6-digit district code, department/province
prefixes), `DataProvenance`, `Money` (PEN), `DateRange`, `RiskLevel`.

## Atomic Design placement

| Level     | Generic (no domain knowledge) | Domain-aware                                      |
| --------- | ----------------------------- | ------------------------------------------------- |
| atoms     | `shared/ui/atoms`             | `features/*/presentation/components/atoms` (rare) |
| molecules | `shared/ui/molecules`         | `features/*/presentation/components/molecules`    |
| organisms | `shared/ui/organisms`         | `features/*/presentation/components/organisms`    |
| templates | `shared/ui/templates`         | `features/*/presentation/templates`               |
| pages     | —                             | `features/*/presentation/pages`                   |

## Rendering strategy

See `CLAUDE.md` §6 and ADRs 0007 (React Compiler) and 0009 (client state).
