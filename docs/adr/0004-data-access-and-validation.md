# 0004. Data access: route loaders, native fetch and Zod validation

- **Status**: Accepted
- **Date**: 2026-12-13
- **Deciders**: Developer

> Installed 2026-12-13: `zod` 4.6.7 in `dependencies`.
>
> Implemented 2026-12-13 (no change to the decision):
>
> - `DataProvenance` (`app/shared/domain/value-objects/data-provenance.ts`) has `source`,
>   `observedAt`, `retrievedAt` and `kind`. Both dates are `CalendarDate` values (a day without time
>   zone): `observedAt` is the day the figure describes (e.g. the week center or the last day of an
>   ONI season); `retrievedAt` is the day the server read the source, in Peru time, given by an
>   injected `Clock` port (`app/shared/domain/ports/clock.ts`, implemented by
>   `app/shared/infrastructure/clock/system-clock.server.ts`). Staleness is measured from `observedAt`.
> - `HttpClient` port: `app/shared/infrastructure/http/http-client.ts`, implemented with native
>   `fetch` and `AbortSignal.timeout` in `fetch-http-client.server.ts`; a non-2xx answer throws
>   `HttpRequestError` (URL and status).
> - A payload that fails validation throws `InvalidSourcePayloadError` with its `source`
>   (`app/shared/infrastructure/errors/invalid-source-payload-error.ts`).

## Context

Data comes from external APIs and endpoints (Open-Meteo, NOAA text files, BCRP JSON, MIDAGRI SISAP
HTML and FrutiData JSON, INDECI CSV, CENEPRED JSON). Several are unofficial and may change shape
without notice, and the product promises reliable figures. The app runs in React Router **Framework
Mode with SSR**: loaders execute on the server, close to the data, and can cache.

Axios was suggested as an HTTP client.

## Options considered

1. **Native `fetch` behind an `HttpClient` port + Zod schemas** — `fetch` is built into Node 18+ and
   browsers (Node 24 here), no dependency. Zod validates every payload at the adapter boundary.
2. **Axios** — interceptors and automatic JSON parsing; ~13 kB gzipped, mostly redundant with `fetch`
   for server-side loaders; still needs a validation library.
3. **ky** (2.3.0) — tiny `fetch` wrapper with retries and timeouts. Useful if retry logic grows.
4. **TanStack Query** (5.108.7) — client-side cache, polling and revalidation. Overlaps with React
   Router loaders/revalidation; only worth it for heavy client-side live updates.

## Decision (proposed)

- Data is loaded in **route `loader`s** (server), which call use cases; adapters use a shared
  `HttpClient` port implemented with **native `fetch`** (timeouts via `AbortSignal.timeout`).
- **Zod** validates every external payload in `infrastructure/schemas` before mapping to domain.
  A payload that fails validation is reported as an error with its source, never shown as data.
- Every domain figure carries `DataProvenance` (`source`, `retrievedAt`, `observedAt`, `kind`: `official` | `model` | `calculated`).
- Axios is **not** added. Revisit `ky` if retry/backoff logic becomes complex, and TanStack Query
  only if a screen needs client-side polling beyond loader revalidation.

## Dependencies

| Package | Version (2026-12-13) | Where          | Why                                                                  |
| ------- | -------------------- | -------------- | -------------------------------------------------------------------- |
| `zod`   | 4.6.7                | `dependencies` | Runtime validation runs in the SSR server (and possibly the browser) |

```powershell
pnpm add zod
```

## Consequences

- No HTTP library to maintain; adapters are easy to test with mocked responses (see ADR 0005).
- Unofficial endpoints (SISAP, FrutiData) are isolated and fail loudly when they change.
- Polite use of public endpoints (caching, at most daily refresh for SISAP) is the adapters' responsibility.
