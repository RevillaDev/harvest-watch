import { describe, expect, it } from "vitest";

import type {
  FoodPricesAcrossRegions,
  RegionVarietyPriceRow,
} from "./get-food-prices-across-regions";
import { makeGetPricesPage } from "./get-prices-page";
import type { PricesScreen } from "./get-prices-screen";

const TODAY = { year: 2026, month: 12, day: 14 };

const REGION_SCREEN: PricesScreen = {
  region: { code: "120000", name: "Junín" },
  regions: [],
  foods: [],
  filters: { food: null, marketLevel: null },
  regionalPrices: { status: "unavailable" },
};

function regionRow(
  regionCode: string,
  regionName: string,
  marketLevel: RegionVarietyPriceRow["marketLevel"],
): RegionVarietyPriceRow {
  return {
    regionCode,
    regionName,
    varietyCode: "010411",
    varietyName: "Papa canchan",
    marketLevel,
    publishedUnit: { name: "Kilogramo", kilograms: 1 },
    pricesPerKilogram: [1, 2, 3],
    variationPercentage: 50,
    riskLevel: "very-high",
  };
}

const POTATO_ACROSS_REGIONS: FoodPricesAcrossRegions = {
  food: { productCode: "0104", foodName: "Papa" },
  months: [
    { year: 2026, month: 10 },
    { year: 2026, month: 11 },
    { year: 2026, month: 12 },
  ],
  rows: [
    regionRow("120000", "Junín", "wholesale"),
    regionRow("120000", "Junín", "retail"),
    regionRow("200000", "Piura", "retail"),
    regionRow("150000", "Lima", "wholesale"),
  ],
  regionsAsked: 25,
  regionsRead: 25,
  regionsWithPrices: 3,
  provenance: {
    source: "MIDAGRI, SISAP",
    observedAt: TODAY,
    retrievedAt: TODAY,
    kind: "official",
  },
};

function createGetPricesPage(
  getFoodPricesAcrossRegions: (input: {
    productCode: string;
    today: typeof TODAY;
  }) => Promise<FoodPricesAcrossRegions>,
) {
  const regionScreenRequests: unknown[] = [];
  const getPricesPage = makeGetPricesPage({
    getPricesScreen: async (input) => {
      regionScreenRequests.push(input);
      return REGION_SCREEN;
    },
    getFoodPricesAcrossRegions,
  });
  return { getPricesPage, regionScreenRequests };
}

describe("getPricesPage", () => {
  it("shows the prices of one region when a region is chosen", async () => {
    const { getPricesPage, regionScreenRequests } = createGetPricesPage(async () => {
      throw new Error("must not read every region");
    });

    const page = await getPricesPage({
      regionCode: "120000",
      foodCode: "0104",
      marketLevel: null,
      today: TODAY,
    });

    expect(page).toEqual({ view: "region", ...REGION_SCREEN });
    expect(regionScreenRequests).toEqual([
      { regionCode: "120000", foodCode: "0104", marketLevel: null, today: TODAY },
    ]);
  });

  it("compares the chosen food across every region, within the chosen market level", async () => {
    const requests: unknown[] = [];
    const { getPricesPage } = createGetPricesPage(async (input) => {
      requests.push(input);
      return POTATO_ACROSS_REGIONS;
    });

    const page = await getPricesPage({
      regionCode: "todas",
      foodCode: "0104",
      marketLevel: "minorista",
      today: TODAY,
    });

    if (page.view !== "all-regions" || page.foodAcrossRegions.status !== "available") {
      throw new Error("expected the food across regions");
    }
    expect(requests).toEqual([{ productCode: "0104", today: TODAY }]);
    expect(page.filters).toEqual({
      food: { productCode: "0104", name: "Papa" },
      marketLevel: "retail",
    });
    expect(page.regions).toHaveLength(28);
    expect(page.foods).toHaveLength(6);
    expect(
      page.foodAcrossRegions.data.rows.map((row) => `${row.regionName} ${row.marketLevel}`),
    ).toEqual(["Junín retail", "Piura retail"]);
    expect(page.foodAcrossRegions.data.regionsWithPrices).toBe(2);
  });

  it("asks to choose a food when every region is chosen without one", async () => {
    const { getPricesPage } = createGetPricesPage(async () => {
      throw new Error("must not read every region");
    });

    const page = await getPricesPage({
      regionCode: "todas",
      foodCode: null,
      marketLevel: null,
      today: TODAY,
    });

    expect(page).toMatchObject({
      view: "all-regions",
      foodAcrossRegions: { status: "no-food-chosen" },
    });
  });

  it("still answers, without prices, when no region answers", async () => {
    const { getPricesPage } = createGetPricesPage(() =>
      Promise.reject(new Error("SISAP did not answer")),
    );

    const page = await getPricesPage({
      regionCode: "todas",
      foodCode: "0104",
      marketLevel: null,
      today: TODAY,
    });

    expect(page).toMatchObject({
      view: "all-regions",
      foodAcrossRegions: { status: "unavailable" },
    });
  });
});
