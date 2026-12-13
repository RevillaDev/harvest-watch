# 0016. Manual record of ENFEN communiqués

- **Status**: Accepted
- **Date**: 2026-12-13
- **Deciders**: Developer

## Context

The official El Niño status in Peru comes from the ENFEN multisectoral commission: a communiqué every
two weeks with the alert status, the expected magnitude and the next communiqué date. Since December
2026 `enfen.imarpe.gob.pe` answers automated requests with a Cloudflare challenge (HTTP 403), which
must not be bypassed. gob.pe publishes some communiqués as HTML, but its latest is N.° 01-2026 while
the current one is N.° 21-2026. The ICEN file from IGP is gone (HTTP 404). See
`docs/features/el-nino.md` → "Slice 2: source access".

## Options considered

1. **Wait for automated access** — no official status on screen until ENFEN or IMARPE offers a feed.
2. **Manual record in the repository** — a person reads each official PDF and transcribes a few
   fields into a JSON file; the app validates it and always links to the PDF.
3. **Calculate an ICEN from NOAA data** — possible, but it is not the official status (that is a
   commission decision that also weighs forecasts) and would be easy to mistake for it.

## Decision

Option 2.

- File: `app/features/el-nino/infrastructure/records/enfen-communiques.json`, a list of
  communiqués (history is kept; the latest is the one with the highest year and number).
- Each entry has the communiqué number and year, `publishedOn`, `alertStatus`, the magnitude outlook
  by period, `nextCommuniqueOn` (if announced), `documentUrl` (the official PDF) and `transcribedOn`.
  The format is described in `docs/features/el-nino.md`.
- The adapter validates the file with Zod at the infrastructure boundary, like any external payload.
- Provenance: `source` = "ENFEN, Comunicado Oficial N.° NN-YYYY", `kind` = `official`,
  `observedAt` = `publishedOn`, `retrievedAt` = `transcribedOn`.
- Only the developer adds or edits entries, from the official PDF, in a commit
  `feat(el-nino): record enfen communique nn-yyyy`. The agent never fills them from news or other
  secondary sources.
- When today is after `nextCommuniqueOn` (or 16 days after `publishedOn` if no date was announced),
  the screen says a newer communiqué may exist.

## Consequences

- The official status is on screen today, traceable to its PDF.
- It is only as current as the last transcription; the "may be outdated" notice makes that visible.
- Revisit when ENFEN or IMARPE offers automated access; the port stays the same and only the adapter
  changes.
