# 0018. Alerts and subscriptions per region

- **Status**: Rejected
- **Date**: 2026-12-14 (proposed), 2026-12-15 (rejected)
- **Deciders**: Developer

## Context

The canvas shows "Recibe alertas de {región}" on the Ficha regional (email or WhatsApp), and the
developer put alerts and subscriptions in scope (decision 6, `docs/project/design-gap-inventory.md`).
Today the app is server-rendered with no database, no user accounts and no stored personal data.
Sending alerts needs four things it does not have:

1. **Storage** of who wants which region and through which channel.
2. **A trigger**: a scheduled job that reads the sources (Open-Meteo rain against the normal,
   CENEPRED scenarios, INDECI emergencies, SISAP price risk) and decides that something is news.
3. **Sending** through a channel provider.
4. **Personal data handling**: an email address or a phone number is personal data under Peru's
   Ley 29733 (Ley de Protección de Datos Personales) and its regulation: consent, purpose, the
   database registration duty, and a way to unsubscribe and delete the data.

## Options considered

1. **Public feed per region, no personal data (RSS/Atom resource route `/alertas/<region>.xml`)** —
   no storage, no provider, no consent flow; any feed reader or automation (including email
   services the user already has) can follow it. Cons: less familiar than "write your email".
2. **Email** with a transactional provider and a small database — familiar; needs a provider
   account and key, a database, double opt-in, unsubscribe links and the Ley 29733 duties.
3. **WhatsApp** (Meta WhatsApp Business Platform) — what many people in Peru use; needs a verified
   business, approved message templates, a per-conversation cost and the same personal data duties.
4. **Telegram channel per region** (the app posts, people join) — no personal data stored by the
   app; needs a bot token and a channel per region; less used in Peru than WhatsApp.

## Decision

Proposed, to be decided by the developer:

- **First step: option 1** (feed per region). It answers "Recibe alertas de {región}" without
  storing personal data, and it forces the hard part every option shares: **the rule that turns
  data into an alert** (the same rule the national "Últimas novedades" block needs). The rule is
  written as domain code with tests and documented before any channel is added.
- **Later, if the developer wants a direct channel**: option 2 (email) before option 3 (WhatsApp),
  each in its own ADR naming the provider, the database, the consent text and the retention period.

Until this ADR is accepted the Ficha regional shows no alerts form.

## Dependencies (if any)

None for option 1: the feed is a React Router resource route that returns XML built with the
standard library.

Options 2–4 add a provider SDK or HTTP client, a database driver and a scheduler. Their packages
and versions will be checked on the registry and listed in their own ADR when the developer picks
one.

## Consequences

- Easier: no personal data, no secrets, no cost; the alert rule becomes reusable by "Últimas
  novedades".
- Harder: a feed needs a scheduled job or an on-request evaluation with cache to know "what is
  new"; feed readers are less common than email or WhatsApp.
- To watch: every alert must carry its source, date and data kind, like every figure in the app.

## Outcome (2026-12-15)

The developer rejected every option, the feed per region included: the app offers no alerts or
subscriptions for now. The Ficha regional shows no "Recibe alertas de {región}" form and the header
shows no "Configurar alertas" button. The national "Últimas novedades" list (ADR 0021) stays the
only place that gathers recent items. Alerts come back only through a new ADR.
