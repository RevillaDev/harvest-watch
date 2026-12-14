import { describe, expect, it } from "vitest";

import { findLargestPriceRises } from "./largest-price-rises";
import type { FoodPrices, VarietyPriceRow } from "./use-cases/get-regional-prices";

function priceRow(
  varietyName: string,
  marketLevel: VarietyPriceRow["marketLevel"],
  pricesPerKilogram: readonly (number | null)[],
  variationPercentage: number | null,
  riskLevel: VarietyPriceRow["riskLevel"] = null,
): VarietyPriceRow {
  return {
    varietyCode: "010401",
    varietyName,
    marketLevel,
    publishedUnit: { name: "Kilogramo", kilograms: 1 },
    pricesPerKilogram,
    variationPercentage,
    riskLevel,
  };
}

function food(productCode: string, foodName: string, rows: VarietyPriceRow[]): FoodPrices {
  return { productCode, foodName, rows };
}

describe("findLargestPriceRises", () => {
  it("gives, for each food, the variety and market whose price rose the most this month", () => {
    const rises = findLargestPriceRises([
      food("0104", "Papa", [
        priceRow("Papa canchan", "wholesale", [2.16, 2.95, 5.27], 78.64),
        priceRow("Papa unica", "wholesale", [1.84, 2.62, 4.71], 79.77, "very-high"),
        priceRow("Papa unica", "retail", [3.25, 3.73, 6.12], 64.08),
      ]),
      food("0611", "Limón", [
        priceRow("Limon sutil bolsa", "wholesale", [1.32, 1.2, 1.5], 25, "high"),
        priceRow("Limon sutil bolsa", "retail", [4.74, 4.64, 4.8], 3.45),
      ]),
    ]);

    expect(rises).toEqual([
      {
        productCode: "0104",
        foodName: "Papa",
        varietyName: "Papa unica",
        marketLevel: "wholesale",
        pricePerKilogram: 4.71,
        variationPercentage: 79.77,
        riskLevel: "very-high",
      },
      {
        productCode: "0611",
        foodName: "Limón",
        varietyName: "Limon sutil bolsa",
        marketLevel: "wholesale",
        pricePerKilogram: 1.5,
        variationPercentage: 25,
        riskLevel: "high",
      },
    ]);
  });

  it("gives the smallest fall when every price of the food went down", () => {
    const [rise] = findLargestPriceRises([
      food("0629", "Plátano", [
        priceRow("Platano isla", "wholesale", [2.72, 2.89, 2.72], -5.88),
        priceRow("Platano palillo", "wholesale", [2.46, 2.5, 2.43], -2.8),
      ]),
    ]);

    expect(rise).toMatchObject({ varietyName: "Platano palillo", variationPercentage: -2.8 });
  });

  it("keeps the first row of the table when two rises are equal", () => {
    const [rise] = findLargestPriceRises([
      food("0629", "Plátano", [
        priceRow("Platano seda (selva)", "wholesale", [2.02, 2.16, 2.16], 0),
        priceRow("Platano seda (selva)", "retail", [3.03, 2.96, 2.96], 0),
      ]),
    ]);

    expect(rise).toMatchObject({ varietyName: "Platano seda (selva)", marketLevel: "wholesale" });
  });

  it("leaves out a food without any price to compare", () => {
    const rises = findLargestPriceRises([
      food("0228", "Tomate", [priceRow("Tomate", "wholesale", [3.36, null, 3.39], null)]),
      food("0212", "Cebolla", []),
    ]);

    expect(rises).toEqual([]);
  });
});
