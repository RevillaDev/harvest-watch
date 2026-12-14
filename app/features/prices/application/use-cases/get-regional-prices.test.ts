import { describe, expect, it } from "vitest";

import type { CalendarMonth } from "~/shared/domain/value-objects/calendar-month";

import type {
  MonthlyPriceQuery,
  RegionalPriceRepository,
  VarietyMonthlyPrices,
} from "../../domain/ports/regional-price-repository";
import { makeGetRegionalPrices } from "./get-regional-prices";

const TODAY = { year: 2026, month: 12, day: 13 };
const OCTOBER: CalendarMonth = { year: 2026, month: 10 };
const NOVEMBER: CalendarMonth = { year: 2026, month: 11 };
const DECEMBER: CalendarMonth = { year: 2026, month: 12 };

const PROVENANCE = {
  source: "MIDAGRI, SISAP",
  observedAt: TODAY,
  retrievedAt: TODAY,
  kind: "official",
} as const;

function prices(
  varietyCode: string,
  varietyName: string,
  marketLevel: VarietyMonthlyPrices["marketLevel"],
  unit: VarietyMonthlyPrices["unit"],
  [october, november, december]: (number | null)[],
): VarietyMonthlyPrices {
  return {
    varietyCode,
    varietyName,
    marketLevel,
    unit,
    monthlyPrices: [
      { month: OCTOBER, price: october ?? null },
      { month: NOVEMBER, price: november ?? null },
      { month: DECEMBER, price: december ?? null },
    ],
  };
}

const KILOGRAM = { name: "Kilogramo", kilograms: 1 };
const SACK = { name: "Saco", kilograms: 50 };

const CANCHAN_WHOLESALE = prices(
  "010411",
  "Papa canchan",
  "wholesale",
  KILOGRAM,
  [1.17, 1.51, 3.1],
);
const CANCHAN_RETAIL = prices("010411", "Papa canchan", "retail", KILOGRAM, [1.77, 2.01, 3.89]);
const AMARILLA_WHOLESALE = prices(
  "010401",
  "Papa amarilla",
  "wholesale",
  KILOGRAM,
  [2.14, 2.71, 3.77],
);
const RICE_WHOLESALE = prices("040103", "Arroz extra", "wholesale", SACK, [184.1, 184.67, 185.22]);
const RICE_RETAIL = prices("040103", "Arroz extra", "retail", KILOGRAM, [4.37, 4.31, null]);

function repositoryAnswering(varieties: VarietyMonthlyPrices[]) {
  const queries: MonthlyPriceQuery[] = [];
  const repository: RegionalPriceRepository = {
    async fetchMonthlyPrices(query) {
      queries.push(query);
      return { varieties, provenance: PROVENANCE };
    },
  };
  return { repository, queries };
}

describe("getRegionalPrices", () => {
  it("asks for the six key foods in the region over the last three months", async () => {
    const { repository, queries } = repositoryAnswering([]);

    await makeGetRegionalPrices({ regionalPriceRepository: repository })({
      regionCode: "120000",
      today: TODAY,
    });

    expect(queries).toEqual([
      {
        regionCode: "120000",
        productCodes: ["0104", "0401", "0611", "0212", "0228", "0629"],
        months: [OCTOBER, NOVEMBER, DECEMBER],
        today: TODAY,
      },
    ]);
  });

  it("answers for Lima when the region is not one SISAP publishes", async () => {
    const { repository, queries } = repositoryAnswering([]);

    const regionalPrices = await makeGetRegionalPrices({ regionalPriceRepository: repository })({
      regionCode: "999999",
      today: TODAY,
    });

    expect(regionalPrices.region).toEqual({ code: "150000", name: "Lima" });
    expect(queries[0]?.regionCode).toBe("150000");
  });

  it("groups the varieties by food, in the order of the key foods", async () => {
    const { repository } = repositoryAnswering([
      RICE_RETAIL,
      CANCHAN_RETAIL,
      RICE_WHOLESALE,
      CANCHAN_WHOLESALE,
      AMARILLA_WHOLESALE,
    ]);

    const regionalPrices = await makeGetRegionalPrices({ regionalPriceRepository: repository })({
      regionCode: "120000",
      today: TODAY,
    });

    expect(regionalPrices.region).toEqual({ code: "120000", name: "Junín" });
    expect(regionalPrices.months).toEqual([OCTOBER, NOVEMBER, DECEMBER]);
    expect(regionalPrices.provenance).toEqual(PROVENANCE);
    expect(regionalPrices.foods.map((food) => [food.productCode, food.foodName])).toEqual([
      ["0104", "Papa"],
      ["0401", "Arroz"],
      ["0611", "Limón"],
      ["0212", "Cebolla"],
      ["0228", "Tomate"],
      ["0629", "Plátano"],
    ]);
    expect(regionalPrices.foods[0]?.rows.map((row) => [row.varietyName, row.marketLevel])).toEqual([
      ["Papa amarilla", "wholesale"],
      ["Papa canchan", "wholesale"],
      ["Papa canchan", "retail"],
    ]);
    expect(regionalPrices.foods[2]?.rows).toEqual([]);
  });

  it("gives each price per kilogram and the variation of the current month against the previous one", async () => {
    const { repository } = repositoryAnswering([RICE_WHOLESALE, RICE_RETAIL]);

    const regionalPrices = await makeGetRegionalPrices({ regionalPriceRepository: repository })({
      regionCode: "120000",
      today: TODAY,
    });

    const [riceWholesale, riceRetail] = regionalPrices.foods[1]?.rows ?? [];
    expect(riceWholesale).toEqual({
      varietyCode: "040103",
      varietyName: "Arroz extra",
      marketLevel: "wholesale",
      publishedUnit: SACK,
      pricesPerKilogram: [3.68, 3.69, 3.7],
      variationPercentage: expect.closeTo(0.298, 3),
      riskLevel: "stable",
    });
    expect(riceRetail).toMatchObject({
      pricesPerKilogram: [4.37, 4.31, null],
      variationPercentage: null,
      riskLevel: null,
    });
  });
});
