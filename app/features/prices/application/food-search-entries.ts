import { KEY_FOODS } from "../domain/entities/key-food";

export const FOOD_SEARCH_ENTRIES = KEY_FOODS.map((food) => ({
  label: food.name,
  category: "Alimento",
  href: `/precios?alimento=${food.productCode}`,
}));
