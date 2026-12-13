# 0015. Server-side in-memory cache for source files

- **Status**: Accepted
- **Date**: 2026-12-13
- **Deciders**: Developer

## Context

The `/el-nino` loader runs three use cases. Two of them read NOAA's weekly file and one reads the ONI
file, so each visit downloads three files from NOAA (the weekly one twice, at the same time). NOAA
publishes the weekly file once a week and the ONI once a month. Downloading on every visit is slow for
the user and not a polite use of the source (`docs/project/data-sources.md`).

## Options considered

1. **No cache** — simplest; every visit pays the download and NOAA gets one request per file per visit.
2. **In-memory cache in the server process, 6 hours** — a decorator around the `HttpClient` port; no
   new dependency. Data at most 6 hours behind the source, which is far below how often NOAA
   publishes. Lost on restart and not shared between server instances, which is acceptable today.
3. **HTTP caching headers / CDN** — depends on the hosting, which is not chosen yet.
4. **External cache (Redis, KV)** — shared between instances, but a new service and dependency.

## Decision

Option 2. `createCachedHttpClient` in `app/shared/infrastructure/http/` wraps any `HttpClient`:

- Keeps the text of each URL for **6 hours** (`timeToLiveInMilliseconds`), measured with an injected
  `now()` so tests do not wait.
- Concurrent requests for the same URL share one download.
- A failed download is not cached: the next request tries again.

Each feature's `composition.server.ts` decides which sources go through the cache.

## Consequences

- One download per file every 6 hours per server process; pages load faster.
- `DataProvenance.retrievedAt` is the day the adapter read the text, cached or not. Around midnight it
  can be one day later than the real download (at most 6 hours apart); acceptable for daily dates.
- Checked 2026-12-13 against NOAA: the `/el-nino` use cases downloaded each file once; a second
  visit took 49 ms instead of 1 872 ms, with the same figures.
- Revisit when the app runs on several instances or serverless (option 3 or 4).
