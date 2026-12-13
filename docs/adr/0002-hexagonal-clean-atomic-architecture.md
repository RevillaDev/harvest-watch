# 0002. Hexagonal + Clean Architecture + Atomic Design, organized by feature

- **Status**: Accepted
- **Date**: 2026-12-13
- **Deciders**: Developer

## Context

Harvest Watch combines many external data sources (ENFEN, NOAA, SENAMHI, Open-Meteo, MIDAGRI SISAP
and FrutiData, INDECI, CENEPRED, BCRP). Several of them are unofficial endpoints that may change
without notice. Business rules (price variation, risk level, data provenance) must be testable without
the network or the UI, and each screen must grow independently.

## Decision

- **Feature modules** under `app/features/<feature-name>/`, one per screen or capability.
- Inside each feature, **Clean Architecture layers**: `domain` → `application` → `infrastructure` /
  `presentation`, with dependencies pointing inward only.
- **Hexagonal ports and adapters**: the application layer depends on ports (interfaces) declared in
  `domain/ports`; each external source is an adapter in `infrastructure/adapters` implementing a port.
  Swapping a source (e.g. Open-Meteo → SENAMHI stations) means writing a new adapter, not touching use cases.
- **Composition root per feature** in `composition.server.ts`, used by React Router `loader`s / `action`s.
- **Atomic Design** for UI: generic atoms/molecules/organisms/templates in `app/shared/ui`;
  domain-aware components in each feature's `presentation/components`; pages in `presentation/pages`.
- **Thin routes**: `app/routes/*.tsx` only connect URL → loader → use case → page.
- A feature is consumed only through its `index.ts`.

## Consequences

- Domain and use cases are unit-testable with in-memory fakes; TDD is cheap.
- Source changes are isolated in adapters and their schemas.
- More files and folders per feature; keep only the folders a feature actually needs.
- Boundaries must be enforced by review and, once ADR 0008 is accepted, by lint rules.
