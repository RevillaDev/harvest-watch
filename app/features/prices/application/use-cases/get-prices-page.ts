import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";

import { KEY_FOODS, type KeyFood } from "../../domain/entities/key-food";
import type { MarketLevel } from "../../domain/ports/regional-price-repository";
import { resolveKeyFood, resolveMarketLevel } from "../../domain/value-objects/price-filters";
import {
  ALL_PRICE_REGIONS_SEARCH_VALUE,
  PRICE_REGIONS,
  type PriceRegion,
} from "../../domain/value-objects/price-region";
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

export function makeGetPricesPage({ getPricesScreen, getFoodPricesAcrossRegions }: Dependencies) {
  return async function getPricesPage(selection: PricesSelection): Promise<PricesPageScreen> {
    if (selection.regionCode !== ALL_PRICE_REGIONS_SEARCH_VALUE) {
      return { view: "region", ...(await getPricesScreen(selection)) };
    }

    const screen = {
      view: "all-regions" as const,
      regions: PRICE_REGIONS,
      foods: KEY_FOODS,
      filters: {
        food: resolveKeyFood(selection.foodCode),
        marketLevel: resolveMarketLevel(selection.marketLevel),
      },
    };
    if (!screen.filters.food) {
      return { ...screen, foodAcrossRegions: { status: "no-food-chosen" } };
    }

    try {
      const foodAcrossRegions = await getFoodPricesAcrossRegions({
        productCode: screen.filters.food.productCode,
        today: selection.today,
      });
      return {
        ...screen,
        foodAcrossRegions: {
          status: "available",
          data: keepMarketLevel(foodAcrossRegions, screen.filters.marketLevel),
        },
      };
    } catch {
      return { ...screen, foodAcrossRegions: { status: "unavailable" } };
    }
  };
}

function keepMarketLevel(
  foodAcrossRegions: FoodPricesAcrossRegions,
  marketLevel: MarketLevel | null,
): FoodPricesAcrossRegions {
  if (!marketLevel) {
    return foodAcrossRegions;
  }
  const rows = foodAcrossRegions.rows.filter((row) => row.marketLevel === marketLevel);
  return {
    ...foodAcrossRegions,
    rows,
    regionsWithPrices: new Set(rows.map((row) => row.regionCode)).size,
  };
}
