import { KEY_FOODS, type KeyFood } from "../entities/key-food";
import type { MarketLevel } from "../ports/regional-price-repository";

const MARKET_LEVEL_SEARCH_VALUES: Record<string, MarketLevel> = {
  mayorista: "wholesale",
  minorista: "retail",
};

export function resolveKeyFood(productCode: string | null): KeyFood | null {
  return KEY_FOODS.find((food) => food.productCode === productCode) ?? null;
}

export function resolveMarketLevel(searchValue: string | null): MarketLevel | null {
  if (searchValue === null || !Object.hasOwn(MARKET_LEVEL_SEARCH_VALUES, searchValue)) {
    return null;
  }
  return MARKET_LEVEL_SEARCH_VALUES[searchValue];
}
