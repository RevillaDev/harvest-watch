import type { FoodPrices, VarietyPriceRow } from "./use-cases/get-regional-prices";

export type FoodPriceRise = Readonly<{
  productCode: string;
  foodName: string;
  varietyName: string;
  marketLevel: VarietyPriceRow["marketLevel"];
  pricePerKilogram: number;
  variationPercentage: number;
  riskLevel: VarietyPriceRow["riskLevel"];
}>;

export function findLargestPriceRises(foods: readonly FoodPrices[]): FoodPriceRise[] {
  return foods.flatMap((food) => {
    const largestRise = largestRiseAmong(food.rows);
    return largestRise
      ? [{ productCode: food.productCode, foodName: food.foodName, ...largestRise }]
      : [];
  });
}

function largestRiseAmong(rows: readonly VarietyPriceRow[]) {
  let largestRise: Omit<FoodPriceRise, "productCode" | "foodName"> | null = null;
  for (const row of rows) {
    const pricePerKilogram = row.pricesPerKilogram.at(-1) ?? null;
    if (row.variationPercentage === null || pricePerKilogram === null) {
      continue;
    }
    if (!largestRise || row.variationPercentage > largestRise.variationPercentage) {
      largestRise = {
        varietyName: row.varietyName,
        marketLevel: row.marketLevel,
        pricePerKilogram,
        variationPercentage: row.variationPercentage,
        riskLevel: row.riskLevel,
      };
    }
  }
  return largestRise;
}
