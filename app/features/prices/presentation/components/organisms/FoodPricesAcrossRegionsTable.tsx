import type { FoodPricesAcrossRegions } from "../../../application/use-cases/get-food-prices-across-regions";

type FoodPricesAcrossRegionsTableProps = {
  foodAcrossRegions: FoodPricesAcrossRegions;
};

export function FoodPricesAcrossRegionsTable({
  foodAcrossRegions,
}: FoodPricesAcrossRegionsTableProps) {
  return <section aria-label={foodAcrossRegions.food.foodName} />;
}
