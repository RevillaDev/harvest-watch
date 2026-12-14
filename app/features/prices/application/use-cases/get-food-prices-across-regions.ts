import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";
import type { CalendarMonth } from "~/shared/domain/value-objects/calendar-month";
import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

import {
  earliestObservedProvenance,
  type GetRegionalPrices,
  readRegionalPricesInBatches,
} from "../read-regional-prices-in-batches";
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

const DEFAULT_REGIONS_AT_A_TIME = 5;

type Dependencies = {
  getRegionalPrices: GetRegionalPrices;
  regionCodes: readonly string[];
  regionsAtATime?: number;
};

export function makeGetFoodPricesAcrossRegions({
  getRegionalPrices,
  regionCodes,
  regionsAtATime = DEFAULT_REGIONS_AT_A_TIME,
}: Dependencies) {
  return async function getFoodPricesAcrossRegions({
    productCode,
    today,
  }: {
    productCode: string;
    today: CalendarDate;
  }): Promise<FoodPricesAcrossRegions> {
    const answered = await readRegionalPricesInBatches({
      getRegionalPrices,
      regionCodes,
      regionsAtATime,
      today,
    });
    const [first] = answered;
    const food = first?.foods.find((foodPrices) => foodPrices.productCode === productCode);
    if (!first || !food) {
      throw new Error(`No SISAP region answered with prices of food ${productCode}`);
    }

    const rowsByRegion = answered.map((regionalPrices) => rowsOfFood(regionalPrices, productCode));
    return {
      food: { productCode, foodName: food.foodName },
      months: first.months,
      rows: rowsByRegion.flat().sort(compareByLargestRise),
      regionsAsked: regionCodes.length,
      regionsRead: answered.length,
      regionsWithPrices: rowsByRegion.filter((rows) => rows.length > 0).length,
      provenance: earliestObservedProvenance(answered),
    };
  };
}

function rowsOfFood(regionalPrices: RegionalPrices, productCode: string): RegionVarietyPriceRow[] {
  const food = regionalPrices.foods.find((foodPrices) => foodPrices.productCode === productCode);
  return (food?.rows ?? []).map((row) => ({
    ...row,
    regionCode: regionalPrices.region.code,
    regionName: regionalPrices.region.name,
  }));
}

function compareByLargestRise(first: RegionVarietyPriceRow, second: RegionVarietyPriceRow): number {
  if (first.variationPercentage === null || second.variationPercentage === null) {
    return Number(first.variationPercentage === null) - Number(second.variationPercentage === null);
  }
  return (
    second.variationPercentage - first.variationPercentage ||
    first.regionName.localeCompare(second.regionName, "es")
  );
}
