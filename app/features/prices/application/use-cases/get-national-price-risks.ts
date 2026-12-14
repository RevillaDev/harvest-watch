import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";
import type { CalendarMonth } from "~/shared/domain/value-objects/calendar-month";
import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

import {
  earliestObservedProvenance,
  type GetRegionalPrices,
  readRegionalPricesInBatches,
} from "../read-regional-prices-in-batches";
import type { RegionalPrices, VarietyPriceRow } from "./get-regional-prices";

export type RegionalPriceRise = Readonly<{
  productCode: string;
  foodName: string;
  varietyName: string;
  regionName: string;
  regionCode: string;
  marketLevel: VarietyPriceRow["marketLevel"];
  previousPricePerKilogram: number;
  pricePerKilogram: number;
  variationPercentage: number;
  riskLevel: VarietyPriceRow["riskLevel"];
}>;

export type NationalPriceRisks = Readonly<{
  rows: readonly RegionalPriceRise[];
  previousMonth: CalendarMonth;
  currentMonth: CalendarMonth;
  regionsRead: number;
  regionsAsked: number;
  region: Readonly<{ code: string; name: string }> | null;
  provenance: DataProvenance;
}>;

export type NationalPriceRisksBlock =
  Readonly<{ status: "available"; data: NationalPriceRisks }> | Readonly<{ status: "unavailable" }>;

const DEFAULT_REGIONS_AT_A_TIME = 5;

type Dependencies = {
  getRegionalPrices: GetRegionalPrices;
  regionCodes: readonly string[];
  regionsAtATime?: number;
};

export function makeGetNationalPriceRisks({
  getRegionalPrices,
  regionCodes,
  regionsAtATime = DEFAULT_REGIONS_AT_A_TIME,
}: Dependencies) {
  return async function getNationalPriceRisks({
    today,
    departmentCode,
  }: {
    today: CalendarDate;
    departmentCode: string | null;
  }): Promise<NationalPriceRisksBlock> {
    const departmentRegionCode = regionCodes.find(
      (code) => departmentCode !== null && code === `${departmentCode}0000`,
    );
    const askedRegionCodes = departmentRegionCode ? [departmentRegionCode] : regionCodes;
    const answered = await readRegionalPricesInBatches({
      getRegionalPrices,
      regionCodes: askedRegionCodes,
      regionsAtATime,
      today,
    });

    const [first] = answered;
    const currentMonth = first?.months.at(-1);
    const previousMonth = first?.months.at(-2);
    if (!first || !currentMonth || !previousMonth) {
      return { status: "unavailable" };
    }

    return {
      status: "available",
      data: {
        rows: largestRisePerFood(answered),
        previousMonth,
        currentMonth,
        regionsRead: answered.length,
        regionsAsked: askedRegionCodes.length,
        region: departmentRegionCode ? first.region : null,
        provenance: { ...earliestObservedProvenance(answered), kind: "calculated" },
      },
    };
  };
}

function largestRisePerFood(answered: readonly RegionalPrices[]): RegionalPriceRise[] {
  const largestByFood = new Map<string, RegionalPriceRise>();
  for (const regionalPrices of answered) {
    for (const food of regionalPrices.foods) {
      for (const row of food.rows) {
        const rise = toRise(regionalPrices, food, row);
        const largest = largestByFood.get(food.productCode);
        if (rise && (!largest || rise.variationPercentage > largest.variationPercentage)) {
          largestByFood.set(food.productCode, rise);
        }
      }
    }
  }
  return [...largestByFood.values()].sort(
    (first, second) => second.variationPercentage - first.variationPercentage,
  );
}

function toRise(
  regionalPrices: RegionalPrices,
  food: RegionalPrices["foods"][number],
  row: VarietyPriceRow,
): RegionalPriceRise | null {
  const pricePerKilogram = row.pricesPerKilogram.at(-1) ?? null;
  const previousPricePerKilogram = row.pricesPerKilogram.at(-2) ?? null;
  if (
    row.variationPercentage === null ||
    pricePerKilogram === null ||
    previousPricePerKilogram === null
  ) {
    return null;
  }
  return {
    productCode: food.productCode,
    foodName: food.foodName,
    varietyName: row.varietyName,
    regionName: regionalPrices.region.name,
    regionCode: regionalPrices.region.code,
    marketLevel: row.marketLevel,
    previousPricePerKilogram,
    pricePerKilogram,
    variationPercentage: row.variationPercentage,
    riskLevel: row.riskLevel,
  };
}
