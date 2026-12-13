# Project overview

**Harvest Watch** helps people in Peru follow, day by day, how El Niño affects each region and the
price of food.

## Questions the product answers

1. What is the state of El Niño today (ocean anomaly, official ENFEN alert, forecast)?
2. What are the temperature and rainfall in a region, province, district or town, day by day?
3. Was that place affected (rain, floods, river overflow, landslides, drought), and when?
4. What does that place produce (rice, potato, lemon…)?
5. Can that damage raise food prices, and what are prices today in Lima and in the regions?

## Screens (designed)

1. National dashboard · 2. El Niño today · 3. Affected areas · 4. Prices · 5. Region profile
   (template valid for every region, province and district).

## Non-functional requirements

- **Data reliability**: 100 % of displayed figures traceable to a source, with date and data kind
  (`official`, `model`, `calculated`). Model data is labelled as such. Stale data is flagged.
- Spanish UI (es-PE), accessible (WCAG 2.1 AA), responsive.
- Polite use of public sources (caching; daily refresh for unofficial endpoints).

Background research (Spanish): [../research/el-nino-peru-research.es.md](../research/el-nino-peru-research.es.md).
Data sources: [data-sources.md](data-sources.md).
