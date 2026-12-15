# 0021. Rule for the "Últimas novedades" list

- **Status**: Accepted
- **Date**: 2026-12-15
- **Deciders**: Developer (chose the items and the window on 2026-12-15)

## Context

The canvas shows "Últimas novedades" on the Panel nacional: dated items from CENEPRED, ENFEN,
MIDAGRI prices and Open-Meteo weather events. The app has no database, so it cannot remember what
was already shown; "new" has to be computed from dates on every request. Each item must say its
source, date and data kind, and none may be written by hand or invented. ADR 0018 names this rule
as the piece alerts would reuse.

## Options considered

1. Items: CENEPRED rain risk scenarios; the latest ENFEN communiqué (manual record); a new yearly
   high of a Lima wholesale price (FrutiData); a capital above a daily rain threshold (Open-Meteo).
2. Window: 7, 14 or 30 days back from today.

## Decision

- **Items** (developer):
  - **CENEPRED scenario**: every rain risk scenario, dated on its first day of validity, tagged
    Vigente, Próximo or Vencido against today, with its SIGRID document. Official data.
  - **Lima yearly high**: for the potato varieties (Amarilla, Canchán, Blanca) and the bag lemon of
    the FrutiData Lima wholesale chart, the first day of the year with the highest daily price,
    dated on that day: "Papa canchán llega a S/ 5,95/kg en mayoristas de Lima, su precio diario más
    alto del año". Calculated from official data.
  - ENFEN and daily rain thresholds are not included.
- **Window** (developer): items dated from 13 days before today onward (14 days with today),
  newest first, at most 8. Upcoming scenarios (dated after today) are included. No "Ver todo".
- **Failures**: a source that cannot be read adds no items and the list says which source is
  missing, so an empty list is never mistaken for "nothing happened".
- Each source feature builds its own items in its application layer; the national dashboard only
  merges, filters and orders them. The item type lives in `shared/domain` (`NewsItem`).

## Consequences

- Easier: the same items can later feed the per-region alerts of ADR 0018.
- Harder: a yearly high only shows while it is less than 14 days old; a later equal price does not
  count as new.
- To watch: if FrutiData or SIGRID change, the list loses those items and says so.
