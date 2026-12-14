import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";

import { KEY_FOODS, type KeyFood } from "../../domain/entities/key-food";
import type { MarketLevel } from "../../domain/ports/regional-price-repository";
import { resolveKeyFood, resolveMarketLevel } from "../../domain/value-objects/price-filters";
import {
  PRICE_REGIONS,
  type PriceRegion,
  resolvePriceRegion,
} from "../../domain/value-objects/price-region";
import { type FoodPriceRise, findLargestPriceRises } from "../largest-price-rises";
import type { RegionalPrices } from "./get-regional-prices";

export type PriceFilters = Readonly<{
  food: KeyFood | null;
  marketLevel: MarketLevel | null;
}>;

export type PricesScreen = Readonly<{
  region: PriceRegion;
  regions: readonly PriceRegion[];
  foods: readonly KeyFood[];
  filters: PriceFilters;
  regionalPrices:
    | Readonly<{
        status: "available";
        data: RegionalPrices;
        largestRises: readonly FoodPriceRise[];
      }>
    | Readonly<{ status: "unavailable" }>;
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
    foodCode,
    marketLevel,
    today,
  }: {
    regionCode: string | null;
    foodCode: string | null;
    marketLevel: string | null;
    today: CalendarDate;
  }): Promise<PricesScreen> {
    const screen = {
      region: resolvePriceRegion(regionCode),
      regions: PRICE_REGIONS,
      foods: KEY_FOODS,
      filters: { food: resolveKeyFood(foodCode), marketLevel: resolveMarketLevel(marketLevel) },
    };

    try {
      const shownPrices = applyFilters(
        await getRegionalPrices({ regionCode, today }),
        screen.filters,
      );
      return {
        ...screen,
        regionalPrices: {
          status: "available",
          data: shownPrices,
          largestRises: findLargestPriceRises(shownPrices.foods),
        },
      };
    } catch {
      return { ...screen, regionalPrices: { status: "unavailable" } };
    }
  };
}

function applyFilters(regionalPrices: RegionalPrices, { food, marketLevel }: PriceFilters) {
  const foods = regionalPrices.foods
    .filter((foodPrices) => !food || foodPrices.productCode === food.productCode)
    .map((foodPrices) => ({
      ...foodPrices,
      rows: foodPrices.rows.filter((row) => !marketLevel || row.marketLevel === marketLevel),
    }));
  return { ...regionalPrices, foods };
}
