import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";

import type { KeyFood } from "../../domain/entities/key-food";
import type { PriceRegion } from "../../domain/value-objects/price-region";
import type { FoodPricesAcrossRegions } from "./get-food-prices-across-regions";
import type { PriceFilters, PricesScreen } from "./get-prices-screen";

export type AllRegionsPricesScreen = Readonly<{
  view: "all-regions";
  regions: readonly PriceRegion[];
  foods: readonly KeyFood[];
  filters: PriceFilters;
  foodAcrossRegions:
    | Readonly<{ status: "available"; data: FoodPricesAcrossRegions }>
    | Readonly<{ status: "no-food-chosen" }>
    | Readonly<{ status: "unavailable" }>;
}>;

export type PricesPageScreen =
  (PricesScreen & Readonly<{ view: "region" }>) | AllRegionsPricesScreen;

type PricesSelection = {
  regionCode: string | null;
  foodCode: string | null;
  marketLevel: string | null;
  today: CalendarDate;
};

type Dependencies = {
  getPricesScreen: (selection: PricesSelection) => Promise<PricesScreen>;
  getFoodPricesAcrossRegions: (input: {
    productCode: string;
    today: CalendarDate;
  }) => Promise<FoodPricesAcrossRegions>;
};

export function makeGetPricesPage({ getPricesScreen }: Dependencies) {
  return async function getPricesPage(selection: PricesSelection): Promise<PricesPageScreen> {
    return { view: "region", ...(await getPricesScreen(selection)) };
  };
}
