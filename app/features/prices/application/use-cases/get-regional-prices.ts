import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";
import {
  addMonths,
  type CalendarMonth,
  monthOf,
} from "~/shared/domain/value-objects/calendar-month";
import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

import { KEY_FOODS, productCodeOfVariety } from "../../domain/entities/key-food";
import type {
  MarketLevel,
  PublishedUnit,
  RegionalPriceRepository,
  VarietyMonthlyPrices,
} from "../../domain/ports/regional-price-repository";
import {
  calculatePriceVariationPercentage,
  convertToPricePerKilogram,
} from "../../domain/services/price-per-kilogram";
import { type PriceRegion, resolvePriceRegion } from "../../domain/value-objects/price-region";
import { classifyPriceRisk, type PriceRiskLevel } from "../../domain/value-objects/price-risk";

export type VarietyPriceRow = Readonly<{
  varietyCode: string;
  varietyName: string;
  marketLevel: MarketLevel;
  publishedUnit: PublishedUnit;
  pricesPerKilogram: readonly (number | null)[];
  variationPercentage: number | null;
  riskLevel: PriceRiskLevel | null;
}>;

export type FoodPrices = Readonly<{
  productCode: string;
  foodName: string;
  rows: readonly VarietyPriceRow[];
}>;

export type RegionalPrices = Readonly<{
  region: PriceRegion;
  months: readonly CalendarMonth[];
  foods: readonly FoodPrices[];
  provenance: DataProvenance;
}>;

const MONTHS_SHOWN = 3;
const MARKET_LEVEL_ORDER: readonly MarketLevel[] = ["wholesale", "retail"];

type Dependencies = {
  regionalPriceRepository: RegionalPriceRepository;
};

export function makeGetRegionalPrices({ regionalPriceRepository }: Dependencies) {
  return async function getRegionalPrices({
    regionCode,
    today,
  }: {
    regionCode: string | null;
    today: CalendarDate;
  }): Promise<RegionalPrices> {
    const region = resolvePriceRegion(regionCode);
    const months = lastMonthsUntil(monthOf(today));
    const { varieties, provenance } = await regionalPriceRepository.fetchMonthlyPrices({
      regionCode: region.code,
      productCodes: KEY_FOODS.map((food) => food.productCode),
      months,
      today,
    });

    return {
      region,
      months,
      foods: KEY_FOODS.map((food) => ({
        productCode: food.productCode,
        foodName: food.name,
        rows: varieties
          .filter((variety) => productCodeOfVariety(variety.varietyCode) === food.productCode)
          .sort(compareVarietyRows)
          .map((variety) => toVarietyPriceRow(variety, months)),
      })),
      provenance,
    };
  };
}

function lastMonthsUntil(currentMonth: CalendarMonth): CalendarMonth[] {
  return Array.from({ length: MONTHS_SHOWN }, (_, index) =>
    addMonths(currentMonth, index - (MONTHS_SHOWN - 1)),
  );
}

function compareVarietyRows(first: VarietyMonthlyPrices, second: VarietyMonthlyPrices): number {
  return (
    first.varietyName.localeCompare(second.varietyName, "es") ||
    MARKET_LEVEL_ORDER.indexOf(first.marketLevel) - MARKET_LEVEL_ORDER.indexOf(second.marketLevel)
  );
}

function toVarietyPriceRow(
  variety: VarietyMonthlyPrices,
  months: readonly CalendarMonth[],
): VarietyPriceRow {
  const publishedPrices = months.map((month) => publishedPriceIn(variety, month));
  const [previousPrice = null, currentPrice = null] = publishedPrices.slice(-2);
  const variationPercentage = calculatePriceVariationPercentage(previousPrice, currentPrice);

  return {
    varietyCode: variety.varietyCode,
    varietyName: variety.varietyName,
    marketLevel: variety.marketLevel,
    publishedUnit: variety.unit,
    pricesPerKilogram: publishedPrices.map((price) =>
      price === null ? null : convertToPricePerKilogram(price, variety.unit.kilograms),
    ),
    variationPercentage,
    riskLevel: variationPercentage === null ? null : classifyPriceRisk(variationPercentage),
  };
}

function publishedPriceIn(variety: VarietyMonthlyPrices, month: CalendarMonth): number | null {
  return (
    variety.monthlyPrices.find(
      (monthlyPrice) =>
        monthlyPrice.month.year === month.year && monthlyPrice.month.month === month.month,
    )?.price ?? null
  );
}
