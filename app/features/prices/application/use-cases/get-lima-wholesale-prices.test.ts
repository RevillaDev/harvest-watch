import { describe, expect, it } from "vitest";

import type {
  LimaWholesaleDailyPriceRepository,
  PublishedDailyPrices,
  VarietyDailyPrices,
} from "../../domain/ports/lima-wholesale-daily-price-repository";
import { makeGetLimaWholesalePrices } from "./get-lima-wholesale-prices";

const OBSERVED_ON = { year: 2026, month: 3, day: 2 };

function variety(
  varietyName: string,
  prices: readonly [string, number | null][],
): VarietyDailyPrices {
  return {
    varietyName,
    days: prices.map(([isoDate, pricePerKilogram]) => {
      const [year, month, day] = isoDate.split("-").map(Number);
      return { date: { year, month, day }, pricePerKilogram };
    }),
  };
}

const PUBLISHED: PublishedDailyPrices = {
  varieties: [
    variety("Papa Blanca", [
      ["2025-12-31", 9],
      ["2026-01-01", 1],
      ["2026-01-02", 2],
      ["2026-02-01", null],
      ["2026-03-01", 3],
    ]),
    variety("Papa Yungay", [["2026-01-01", 7]]),
    variety("Papa Canchan", [
      ["2026-01-01", 1.5],
      ["2026-01-02", 2.5],
      ["2026-02-10", 5.95],
      ["2026-02-11", 4],
      ["2026-03-02", 4.95],
    ]),
  ],
  provenance: {
    source: "MIDAGRI, FrutiData (con datos de SISAP)",
    observedAt: OBSERVED_ON,
    retrievedAt: OBSERVED_ON,
    kind: "official",
  },
};

function createGetLimaWholesalePrices(
  fetchDailyPrices: LimaWholesaleDailyPriceRepository["fetchDailyPrices"],
) {
  const getLimaWholesalePrices = makeGetLimaWholesalePrices({
    limaWholesaleDailyPriceRepository: { fetchDailyPrices },
  });
  return () => getLimaWholesalePrices({ crop: "potato" });
}

describe("getLimaWholesalePrices", () => {
  it("averages each shown variety by month of the year of the latest price", async () => {
    const block = await createGetLimaWholesalePrices(async () => PUBLISHED)();

    if (block.status !== "available") throw new Error("expected prices");
    const { year, months, firstDay, lastDay, varieties } = block.data;
    expect(year).toBe(2026);
    expect(months).toEqual([
      { year: 2026, month: 1 },
      { year: 2026, month: 2 },
      { year: 2026, month: 3 },
    ]);
    expect(firstDay).toEqual({ year: 2026, month: 1, day: 1 });
    expect(lastDay).toEqual(OBSERVED_ON);
    expect(varieties.map((shown) => [shown.name, shown.monthlyAverages])).toEqual([
      ["Canchán", [2, 4.975, 4.95]],
      ["Blanca", [1.5, null, 3]],
    ]);
  });

  it("gives each variety its latest and its highest daily price of the year", async () => {
    const block = await createGetLimaWholesalePrices(async () => PUBLISHED)();

    if (block.status !== "available") throw new Error("expected prices");
    const [canchan, blanca] = block.data.varieties;
    expect(canchan.latestPrice).toEqual({ date: OBSERVED_ON, pricePerKilogram: 4.95 });
    expect(canchan.highestPrice).toEqual({
      date: { year: 2026, month: 2, day: 10 },
      pricePerKilogram: 5.95,
    });
    expect(blanca.highestPrice).toEqual({
      date: { year: 2026, month: 3, day: 1 },
      pricePerKilogram: 3,
    });
  });

  it("marks the monthly averages as calculated from the official daily prices", async () => {
    const block = await createGetLimaWholesalePrices(async () => PUBLISHED)();

    if (block.status !== "available") throw new Error("expected prices");
    expect(block.data.provenance).toEqual({ ...PUBLISHED.provenance, kind: "calculated" });
  });

  it("shows the lemon sold by the bag, asking FrutiData for the lemon chart", async () => {
    const askedCrops: string[] = [];
    const getLimaWholesalePrices = makeGetLimaWholesalePrices({
      limaWholesaleDailyPriceRepository: {
        fetchDailyPrices: async (crop) => {
          askedCrops.push(crop);
          return {
            ...PUBLISHED,
            varieties: [
              variety("Limon Sutil (Bolsa)", [
                ["2026-01-01", 1.25],
                ["2026-03-02", 1.42],
              ]),
              variety("Limon Sutil (Cajón)", [["2026-03-02", 1.9]]),
            ],
          };
        },
      },
    });

    const block = await getLimaWholesalePrices({ crop: "lemon" });

    expect(askedCrops).toEqual(["lemon"]);
    if (block.status !== "available") throw new Error("expected prices");
    expect(block.data.varieties.map((shown) => [shown.name, shown.monthlyAverages])).toEqual([
      ["Limón sutil", [1.25, null, 1.42]],
    ]);
  });

  it("is unavailable when FrutiData fails or has none of the shown varieties", async () => {
    const failing = await createGetLimaWholesalePrices(() =>
      Promise.reject(new Error("FrutiData did not answer")),
    )();
    const withoutShownVarieties = await createGetLimaWholesalePrices(async () => ({
      ...PUBLISHED,
      varieties: [variety("Papa Yungay", [["2026-03-02", 2]])],
    }))();

    expect(failing).toEqual({ status: "unavailable" });
    expect(withoutShownVarieties).toEqual({ status: "unavailable" });
  });
});
