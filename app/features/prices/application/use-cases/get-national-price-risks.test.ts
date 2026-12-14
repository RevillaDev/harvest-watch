import { describe, expect, it } from "vitest";

import { makeGetNationalPriceRisks } from "./get-national-price-risks";
import type { RegionalPrices, VarietyPriceRow } from "./get-regional-prices";

const TODAY = { year: 2026, month: 12, day: 14 };

function row(
  varietyName: string,
  marketLevel: VarietyPriceRow["marketLevel"],
  pricesPerKilogram: readonly (number | null)[],
  variationPercentage: number | null,
  riskLevel: VarietyPriceRow["riskLevel"],
): VarietyPriceRow {
  return {
    varietyCode: varietyName,
    varietyName,
    marketLevel,
    publishedUnit: { name: "Kilogramo", kilograms: 1 },
    pricesPerKilogram,
    variationPercentage,
    riskLevel,
  };
}

function regionalPrices(
  code: string,
  name: string,
  foods: RegionalPrices["foods"],
): RegionalPrices {
  return {
    region: { code, name },
    months: [
      { year: 2026, month: 10 },
      { year: 2026, month: 11 },
      { year: 2026, month: 12 },
    ],
    foods,
    provenance: {
      source: "MIDAGRI, SISAP",
      observedAt: { year: 2026, month: 12, day: 13 },
      retrievedAt: TODAY,
      kind: "official",
    },
  };
}

const PRICES_BY_REGION: Record<string, RegionalPrices> = {
  "150000": regionalPrices("150000", "Lima", [
    {
      productCode: "0104",
      foodName: "Papa",
      rows: [row("Papa blanca", "wholesale", [1, 1.9, 3.42], 80, "very-high")],
    },
    {
      productCode: "0611",
      foodName: "Limón",
      rows: [row("Limón sutil", "retail", [4, 4, 5], 25, "high")],
    },
  ]),
  "200000": regionalPrices("200000", "Piura", [
    {
      productCode: "0104",
      foodName: "Papa",
      rows: [row("Papa canchan", "retail", [2.99, 3.65, 5.7], 56.2, "very-high")],
    },
    {
      productCode: "0611",
      foodName: "Limón",
      rows: [row("Limón sutil", "wholesale", [2, 2.02, 2.5], 23.8, "high")],
    },
  ]),
};

describe("getNationalPriceRisks", () => {
  it("keeps, for each food, the region where its price rose the most against last month", async () => {
    const getNationalPriceRisks = makeGetNationalPriceRisks({
      getRegionalPrices: async ({ regionCode }) => PRICES_BY_REGION[regionCode ?? ""],
      regionCodes: ["150000", "200000"],
    });

    const result = await getNationalPriceRisks({ today: TODAY, departmentCode: null });

    if (result.status !== "available") throw new Error("expected price risks");
    expect(result.data.rows).toEqual([
      {
        productCode: "0104",
        foodName: "Papa",
        varietyName: "Papa blanca",
        regionName: "Lima",
        regionCode: "150000",
        marketLevel: "wholesale",
        previousPricePerKilogram: 1.9,
        pricePerKilogram: 3.42,
        variationPercentage: 80,
        riskLevel: "very-high",
      },
      {
        productCode: "0611",
        foodName: "Limón",
        varietyName: "Limón sutil",
        regionName: "Lima",
        regionCode: "150000",
        marketLevel: "retail",
        previousPricePerKilogram: 4,
        pricePerKilogram: 5,
        variationPercentage: 25,
        riskLevel: "high",
      },
    ]);
    expect(result.data.previousMonth).toEqual({ year: 2026, month: 11 });
    expect(result.data.currentMonth).toEqual({ year: 2026, month: 12 });
    expect(result.data.regionsRead).toBe(2);
    expect(result.data.regionsAsked).toBe(2);
    expect(result.data.provenance).toEqual({
      source: "MIDAGRI, SISAP",
      observedAt: { year: 2026, month: 12, day: 13 },
      retrievedAt: TODAY,
      kind: "calculated",
    });
  });

  it("keeps, for each food, the variety and market that rose the most in one department", async () => {
    const regionsAskedFor: (string | null)[] = [];
    const getNationalPriceRisks = makeGetNationalPriceRisks({
      getRegionalPrices: async ({ regionCode }) => {
        regionsAskedFor.push(regionCode);
        return PRICES_BY_REGION[regionCode ?? ""];
      },
      regionCodes: ["150000", "200000"],
    });

    const result = await getNationalPriceRisks({ today: TODAY, departmentCode: "20" });

    if (result.status !== "available") throw new Error("expected price risks");
    expect(regionsAskedFor).toEqual(["200000"]);
    expect(result.data.region).toEqual({ code: "200000", name: "Piura" });
    expect(result.data.rows.map((rise) => [rise.varietyName, rise.regionName])).toEqual([
      ["Papa canchan", "Piura"],
      ["Limón sutil", "Piura"],
    ]);
    expect(result.data.regionsRead).toBe(1);
    expect(result.data.regionsAsked).toBe(1);
  });

  it("looks at the whole country when the department has no SISAP region", async () => {
    const getNationalPriceRisks = makeGetNationalPriceRisks({
      getRegionalPrices: async ({ regionCode }) => PRICES_BY_REGION[regionCode ?? ""],
      regionCodes: ["150000", "200000"],
    });

    const national = await getNationalPriceRisks({ today: TODAY, departmentCode: null });
    const unknown = await getNationalPriceRisks({ today: TODAY, departmentCode: "04" });

    for (const result of [national, unknown]) {
      if (result.status !== "available") throw new Error("expected price risks");
      expect(result.data.region).toBeNull();
      expect(result.data.regionsAsked).toBe(2);
    }
  });

  it("is unavailable when SISAP does not answer for the department", async () => {
    const getNationalPriceRisks = makeGetNationalPriceRisks({
      getRegionalPrices: async ({ regionCode }) => {
        throw new Error(`down ${regionCode}`);
      },
      regionCodes: ["150000", "200000"],
    });

    expect(await getNationalPriceRisks({ today: TODAY, departmentCode: "15" })).toEqual({
      status: "unavailable",
    });
  });

  it("skips the regions SISAP could not answer, and is unavailable when none answered", async () => {
    const partly = makeGetNationalPriceRisks({
      getRegionalPrices: async ({ regionCode }) => {
        if (regionCode === "150000") throw new Error("down");
        return PRICES_BY_REGION[regionCode ?? ""];
      },
      regionCodes: ["150000", "200000"],
    });
    const none = makeGetNationalPriceRisks({
      getRegionalPrices: async () => {
        throw new Error("down");
      },
      regionCodes: ["150000", "200000"],
    });

    const partlyResult = await partly({ today: TODAY, departmentCode: null });
    if (partlyResult.status !== "available") throw new Error("expected price risks");
    expect(partlyResult.data.rows.map((rise) => rise.regionName)).toEqual(["Piura", "Piura"]);
    expect(partlyResult.data.regionsRead).toBe(1);
    expect(await none({ today: TODAY, departmentCode: null })).toEqual({ status: "unavailable" });
  });

  it("asks SISAP a few regions at a time", async () => {
    let regionsInFlight = 0;
    let mostRegionsInFlight = 0;
    const getNationalPriceRisks = makeGetNationalPriceRisks({
      getRegionalPrices: async ({ regionCode }) => {
        regionsInFlight += 1;
        mostRegionsInFlight = Math.max(mostRegionsInFlight, regionsInFlight);
        await new Promise((resolve) => setTimeout(resolve, 1));
        regionsInFlight -= 1;
        return { ...PRICES_BY_REGION["200000"], region: { code: regionCode ?? "", name: "X" } };
      },
      regionCodes: ["01", "02", "03", "04", "05", "06", "07"],
      regionsAtATime: 3,
    });

    await getNationalPriceRisks({ today: TODAY, departmentCode: null });

    expect(mostRegionsInFlight).toBe(3);
  });
});
