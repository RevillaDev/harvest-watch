import { describe, expect, it } from "vitest";

import { makeGetFoodPricesAcrossRegions } from "./get-food-prices-across-regions";
import type { RegionalPrices, VarietyPriceRow } from "./get-regional-prices";

const TODAY = { year: 2026, month: 12, day: 14 };

function row(
  varietyName: string,
  marketLevel: VarietyPriceRow["marketLevel"],
  variationPercentage: number | null,
): VarietyPriceRow {
  return {
    varietyCode: varietyName,
    varietyName,
    marketLevel,
    publishedUnit: { name: "Kilogramo", kilograms: 1 },
    pricesPerKilogram: [1, 2, 3],
    variationPercentage,
    riskLevel: variationPercentage === null ? null : "watch",
  };
}

function regionalPrices(
  code: string,
  name: string,
  observedDay: number,
  potatoRows: readonly VarietyPriceRow[],
): RegionalPrices {
  return {
    region: { code, name },
    months: [
      { year: 2026, month: 10 },
      { year: 2026, month: 11 },
      { year: 2026, month: 12 },
    ],
    foods: [
      { productCode: "0104", foodName: "Papa", rows: potatoRows },
      { productCode: "0611", foodName: "Limón", rows: [row("Limón sutil", "retail", 90)] },
    ],
    provenance: {
      source: "MIDAGRI, SISAP",
      observedAt: { year: 2026, month: 12, day: observedDay },
      retrievedAt: TODAY,
      kind: "official",
    },
  };
}

const PRICES_BY_REGION: Record<string, RegionalPrices> = {
  "150000": regionalPrices("150000", "Lima", 13, [
    row("Papa blanca", "wholesale", 12),
    row("Papa blanca", "retail", null),
  ]),
  "200000": regionalPrices("200000", "Piura", 12, [row("Papa canchan", "retail", 56.2)]),
  "030000": regionalPrices("030000", "Apurímac", 14, []),
  "120000": regionalPrices("120000", "Junín", 13, [row("Papa yungay", "wholesale", 12)]),
};

function createGetFoodPricesAcrossRegions(regionCodes: readonly string[]) {
  return makeGetFoodPricesAcrossRegions({
    getRegionalPrices: async ({ regionCode }) => {
      const prices = PRICES_BY_REGION[regionCode ?? ""];
      if (!prices) throw new Error(`SISAP did not answer for ${regionCode}`);
      return prices;
    },
    regionCodes,
  });
}

describe("getFoodPricesAcrossRegions", () => {
  it("lists the food's rows of every region, largest rise first and rows without variation last", async () => {
    const getFoodPricesAcrossRegions = createGetFoodPricesAcrossRegions([
      "150000",
      "200000",
      "030000",
      "120000",
    ]);

    const { food, rows, months } = await getFoodPricesAcrossRegions({
      productCode: "0104",
      today: TODAY,
    });

    expect(food).toEqual({ productCode: "0104", foodName: "Papa" });
    expect(months.at(-1)).toEqual({ year: 2026, month: 12 });
    expect(
      rows.map((regionRow) => [regionRow.regionName, regionRow.varietyName, regionRow.marketLevel]),
    ).toEqual([
      ["Piura", "Papa canchan", "retail"],
      ["Junín", "Papa yungay", "wholesale"],
      ["Lima", "Papa blanca", "wholesale"],
      ["Lima", "Papa blanca", "retail"],
    ]);
    expect(rows[0]).toMatchObject({ regionCode: "200000", variationPercentage: 56.2 });
  });

  it("counts the regions read, the ones that publish the food and dates the table by the oldest answer", async () => {
    const getFoodPricesAcrossRegions = createGetFoodPricesAcrossRegions([
      "150000",
      "200000",
      "030000",
      "999999",
    ]);

    const result = await getFoodPricesAcrossRegions({ productCode: "0104", today: TODAY });

    expect(result.regionsAsked).toBe(4);
    expect(result.regionsRead).toBe(3);
    expect(result.regionsWithPrices).toBe(2);
    expect(result.provenance).toEqual({
      source: "MIDAGRI, SISAP",
      observedAt: { year: 2026, month: 12, day: 12 },
      retrievedAt: TODAY,
      kind: "official",
    });
  });

  it("fails when no region answers", async () => {
    const getFoodPricesAcrossRegions = createGetFoodPricesAcrossRegions(["999999"]);

    await expect(
      getFoodPricesAcrossRegions({ productCode: "0104", today: TODAY }),
    ).rejects.toThrow();
  });
});
