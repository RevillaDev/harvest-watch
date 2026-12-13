import type { PriceFilters } from "../../application/use-cases/get-prices-screen";

type MarketLevel = NonNullable<PriceFilters["marketLevel"]>;

export const MARKET_LEVEL_SEARCH_VALUES: Record<MarketLevel, string> = {
  wholesale: "mayorista",
  retail: "minorista",
};
