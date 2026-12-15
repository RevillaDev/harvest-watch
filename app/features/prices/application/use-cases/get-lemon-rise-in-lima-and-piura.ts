import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";
import type { CalendarMonth } from "~/shared/domain/value-objects/calendar-month";
import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

import type { RegionalPrices } from "./get-regional-prices";

export type RegionalLemonRise = Readonly<{
  regionName: string;
  pricePerKilogram: number;
  variationPercentage: number;
}>;

export type LemonRiseInLimaAndPiura = Readonly<{
  previousMonth: CalendarMonth;
  currentMonth: CalendarMonth;
  regions: readonly RegionalLemonRise[];
  provenance: DataProvenance;
}>;

export type LemonRiseInLimaAndPiuraBlock =
  | Readonly<{ status: "available"; data: LemonRiseInLimaAndPiura }>
  | Readonly<{ status: "unavailable" }>;

type Dependencies = {
  getRegionalPrices: (input: {
    regionCode: string | null;
    today: CalendarDate;
  }) => Promise<RegionalPrices>;
};

export function makeGetLemonRiseInLimaAndPiura({ getRegionalPrices }: Dependencies) {
  return async function getLemonRiseInLimaAndPiura({
    today,
  }: {
    today: CalendarDate;
  }): Promise<LemonRiseInLimaAndPiuraBlock> {
    throw new Error(`Not implemented: ${today.year} ${typeof getRegionalPrices}`);
  };
}
