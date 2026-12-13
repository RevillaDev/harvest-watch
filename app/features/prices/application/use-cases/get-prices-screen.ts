import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";

import {
  PRICE_REGIONS,
  type PriceRegion,
  resolvePriceRegion,
} from "../../domain/value-objects/price-region";
import type { RegionalPrices } from "./get-regional-prices";

export type PricesScreen = Readonly<{
  region: PriceRegion;
  regions: readonly PriceRegion[];
  regionalPrices:
    Readonly<{ status: "available"; data: RegionalPrices }> | Readonly<{ status: "unavailable" }>;
}>;

type Dependencies = {
  getRegionalPrices: (input: {
    regionCode: string | null;
    today: CalendarDate;
  }) => Promise<RegionalPrices>;
};

export function makeGetPricesScreen({ getRegionalPrices }: Dependencies) {
  return async function getPricesScreen({
    regionCode,
    today,
  }: {
    regionCode: string | null;
    today: CalendarDate;
  }): Promise<PricesScreen> {
    const region = resolvePriceRegion(regionCode);

    try {
      const data = await getRegionalPrices({ regionCode, today });
      return { region, regions: PRICE_REGIONS, regionalPrices: { status: "available", data } };
    } catch {
      return { region, regions: PRICE_REGIONS, regionalPrices: { status: "unavailable" } };
    }
  };
}
