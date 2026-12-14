import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";

import type { MarketLevel } from "../ports/regional-price-repository";

export type FishPrice = Readonly<{
  species: string;
  market: string;
  marketLevel: MarketLevel;
  pricePerKilogram: number;
  observedOn: CalendarDate;
  source: string;
  documentUrl: string;
  transcribedOn: CalendarDate;
}>;
