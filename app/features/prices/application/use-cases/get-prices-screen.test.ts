import { describe, expect, it } from "vitest";

import { makeGetPricesScreen } from "./get-prices-screen";
import type { RegionalPrices, VarietyPriceRow } from "./get-regional-prices";

const TODAY = { year: 2026, month: 12, day: 13 };

const JUNIN_PRICES: RegionalPrices = {
  region: { code: "120000", name: "Junín" },
  months: [
    { year: 2026, month: 10 },
    { year: 2026, month: 11 },
    { year: 2026, month: 12 },
  ],
  foods: [
    {
      productCode: "0104",
      foodName: "Papa",
      rows: [priceRow("010401", "wholesale"), priceRow("010401", "retail")],
    },
    { productCode: "0611", foodName: "Limón", rows: [priceRow("061101", "wholesale")] },
  ],
  provenance: {
    source: "MIDAGRI, SISAP",
    observedAt: TODAY,
    retrievedAt: TODAY,
    kind: "official",
  },
};

function priceRow(
  varietyCode: string,
  marketLevel: VarietyPriceRow["marketLevel"],
): VarietyPriceRow {
  return {
    varietyCode,
    varietyName: `Variedad ${varietyCode}`,
    marketLevel,
    publishedUnit: { name: "Kilogramo", kilograms: 1 },
    pricesPerKilogram: [1, 2, 3],
    variationPercentage: 50,
    riskLevel: "very-high",
  };
}

function screenWith(filters: { foodCode?: string | null; marketLevel?: string | null }) {
  const getPricesScreen = makeGetPricesScreen({ getRegionalPrices: async () => JUNIN_PRICES });
  return getPricesScreen({
    regionCode: "120000",
    foodCode: filters.foodCode ?? null,
    marketLevel: filters.marketLevel ?? null,
    today: TODAY,
  });
}

function shownRows(screen: Awaited<ReturnType<typeof screenWith>>) {
  if (screen.regionalPrices.status !== "available") {
    throw new Error("expected prices");
  }
  return screen.regionalPrices.data.foods.map((food) => [
    food.foodName,
    food.rows.map((row) => `${row.varietyCode} ${row.marketLevel}`),
  ]);
}

describe("getPricesScreen", () => {
  it("gives the chosen region, every region to choose from and its prices", async () => {
    const requests: unknown[] = [];
    const getPricesScreen = makeGetPricesScreen({
      getRegionalPrices: async (input) => {
        requests.push(input);
        return JUNIN_PRICES;
      },
    });

    const screen = await getPricesScreen({
      regionCode: "120000",
      foodCode: null,
      marketLevel: null,
      today: TODAY,
    });

    expect(screen.region).toEqual({ code: "120000", name: "Junín" });
    expect(screen.regions).toHaveLength(28);
    expect(screen.regionalPrices).toMatchObject({ status: "available", data: JUNIN_PRICES });
    expect(requests).toEqual([{ regionCode: "120000", today: TODAY }]);
  });

  it("names Lima when the requested region is unknown", async () => {
    const getPricesScreen = makeGetPricesScreen({
      getRegionalPrices: async () => JUNIN_PRICES,
    });

    const screen = await getPricesScreen({
      regionCode: "lima",
      foodCode: null,
      marketLevel: null,
      today: TODAY,
    });

    expect(screen.region).toEqual({ code: "150000", name: "Lima" });
  });

  it("still answers, without prices, when SISAP fails", async () => {
    const getPricesScreen = makeGetPricesScreen({
      getRegionalPrices: () => Promise.reject(new Error("SISAP did not answer")),
    });

    const screen = await getPricesScreen({
      regionCode: "120000",
      foodCode: "0104",
      marketLevel: "mayorista",
      today: TODAY,
    });

    expect(screen.region).toEqual({ code: "120000", name: "Junín" });
    expect(screen.regionalPrices).toEqual({ status: "unavailable" });
    expect(screen.filters).toEqual({
      food: { productCode: "0104", name: "Papa" },
      marketLevel: "wholesale",
    });
  });

  it("gives the key foods to filter by and no filter by default", async () => {
    const screen = await screenWith({});

    expect(screen.foods.map((food) => food.name)).toEqual([
      "Papa",
      "Arroz",
      "Limón",
      "Cebolla",
      "Tomate",
      "Plátano",
    ]);
    expect(screen.filters).toEqual({ food: null, marketLevel: null });
    expect(shownRows(screen)).toEqual([
      ["Papa", ["010401 wholesale", "010401 retail"]],
      ["Limón", ["061101 wholesale"]],
    ]);
  });

  it("shows only the chosen food", async () => {
    const screen = await screenWith({ foodCode: "0611" });

    expect(screen.filters.food).toEqual({ productCode: "0611", name: "Limón" });
    expect(shownRows(screen)).toEqual([["Limón", ["061101 wholesale"]]]);
  });

  it("shows only the rows of the chosen market level, keeping every food", async () => {
    const screen = await screenWith({ marketLevel: "minorista" });

    expect(screen.filters.marketLevel).toBe("retail");
    expect(shownRows(screen)).toEqual([
      ["Papa", ["010401 retail"]],
      ["Limón", []],
    ]);
  });

  it("gives the largest rise of each shown food, within the chosen market level", async () => {
    const screen = await screenWith({ marketLevel: "minorista" });

    if (screen.regionalPrices.status !== "available") {
      throw new Error("expected prices");
    }
    expect(screen.regionalPrices.largestRises).toEqual([
      {
        productCode: "0104",
        foodName: "Papa",
        varietyName: "Variedad 010401",
        marketLevel: "retail",
        pricePerKilogram: 3,
        variationPercentage: 50,
        riskLevel: "very-high",
      },
    ]);
  });

  it("ignores unknown filter values", async () => {
    const screen = await screenWith({ foodCode: "papa", marketLevel: "todos" });

    expect(screen.filters).toEqual({ food: null, marketLevel: null });
    expect(shownRows(screen)).toHaveLength(2);
  });
});
