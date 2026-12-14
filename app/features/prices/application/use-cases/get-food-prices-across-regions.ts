import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";
import type { CalendarMonth } from "~/shared/domain/value-objects/calendar-month";
import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

import type { RegionalPrices, VarietyPriceRow } from "./get-regional-prices";

export type RegionVarietyPriceRow = VarietyPriceRow &
  Readonly<{ regionCode: string; regionName: string }>;

export type FoodPricesAcrossRegions = Readonly<{
  food: Readonly<{ productCode: string; foodName: string }>;
  months: readonly CalendarMonth[];
  rows: readonly RegionVarietyPriceRow[];
  regionsAsked: number;
  regionsRead: number;
  regionsWithPrices: number;
  provenance: DataProvenance;
}>;

type Dependencies = {
  getRegionalPrices: (input: {
    regionCode: string | null;
    today: CalendarDate;
  }) => Promise<RegionalPrices>;
  regionCodes: readonly string[];
  regionsAtATime?: number;
};

export function makeGetFoodPricesAcrossRegions({ regionCodes }: Dependencies) {
  return async function getFoodPricesAcrossRegions({
    productCode,
  }: {
    productCode: string;
    today: CalendarDate;
  }): Promise<FoodPricesAcrossRegions> {
    throw new Error(`Not implemented for ${productCode} in ${regionCodes.length} regions`);
  };
}
