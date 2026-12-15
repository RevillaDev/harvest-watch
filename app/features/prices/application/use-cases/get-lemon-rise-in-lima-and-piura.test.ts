import { describe, expect, it } from "vitest";

import { makeGetLemonRiseInLimaAndPiura } from "./get-lemon-rise-in-lima-and-piura";
import type { RegionalPrices, VarietyPriceRow } from "./get-regional-prices";

const TODAY = { year: 2026, month: 12, day: 15 };

function lemonRow(
  varietyCode: string,
  marketLevel: VarietyPriceRow["marketLevel"],
  pricesPerKilogram: readonly (number | null)[],
  variationPercentage: number | null,
): VarietyPriceRow {
  return {
    varietyCode,
    varietyName: varietyCode === "061101" ? "Limon sutil bolsa" : "Limon sutil cajon",
    marketLevel,
    publishedUnit: { name: "Bolsa", kilograms: 50 },
    pricesPerKilogram,
    variationPercentage,
    riskLevel: null,
  };
}

function regionalPrices(
  code: string,
  name: string,
  rows: readonly VarietyPriceRow[],
): RegionalPrices {
  return {
    region: { code, name },
    months: [
      { year: 2026, month: 10 },
      { year: 2026, month: 11 },
      { year: 2026, month: 12 },
    ],
    foods: [{ productCode: "0611", foodName: "Limón", rows }],
    provenance: {
      source: "MIDAGRI, SISAP",
      observedAt: TODAY,
      retrievedAt: TODAY,
      kind: "official",
    },
  };
}

const LIMA = regionalPrices("150000", "Lima", [
  lemonRow("061101", "wholesale", [1.32, 1.2, 1.49], 24.39),
  lemonRow("061102", "wholesale", [1.75, 1.79, 2.08], 15.95),
]);
const PIURA = regionalPrices("200000", "Piura", [
  lemonRow("061101", "retail", [3, 3.2, 3.5], 9.38),
  lemonRow("061101", "wholesale", [2, 2.02, 2.51], 24.64),
]);

describe("getLemonRiseInLimaAndPiura", () => {
  it("compares the wholesale bag lemon of Lima and Piura against the previous month", async () => {
    const askedRegions: (string | null)[] = [];
    const getLemonRiseInLimaAndPiura = makeGetLemonRiseInLimaAndPiura({
      getRegionalPrices: async ({ regionCode }) => {
        askedRegions.push(regionCode);
        return regionCode === "200000" ? PIURA : LIMA;
      },
    });

    const block = await getLemonRiseInLimaAndPiura({ today: TODAY });

    expect(askedRegions).toEqual(["150000", "200000"]);
    expect(block).toEqual({
      status: "available",
      data: {
        previousMonth: { year: 2026, month: 11 },
        currentMonth: { year: 2026, month: 12 },
        regions: [
          { regionName: "Lima", pricePerKilogram: 1.49, variationPercentage: 24.39 },
          { regionName: "Piura", pricePerKilogram: 2.51, variationPercentage: 24.64 },
        ],
        provenance: { ...LIMA.provenance, kind: "calculated" },
      },
    });
  });

  it("is unavailable when a region has no variation or SISAP fails", async () => {
    const withoutPiuraVariation = makeGetLemonRiseInLimaAndPiura({
      getRegionalPrices: async ({ regionCode }) =>
        regionCode === "200000"
          ? regionalPrices("200000", "Piura", [
              lemonRow("061101", "wholesale", [2, null, 2.51], null),
            ])
          : LIMA,
    });
    const failing = makeGetLemonRiseInLimaAndPiura({
      getRegionalPrices: async () => {
        throw new Error("SISAP down");
      },
    });

    expect(await withoutPiuraVariation({ today: TODAY })).toEqual({ status: "unavailable" });
    expect(await failing({ today: TODAY })).toEqual({ status: "unavailable" });
  });
});
