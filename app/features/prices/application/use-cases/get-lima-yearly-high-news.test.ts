import { describe, expect, it } from "vitest";

import type { LimaWholesaleCrop, LimaWholesalePricesBlock } from "./get-lima-wholesale-prices";
import { makeGetLimaYearlyHighNews } from "./get-lima-yearly-high-news";

const LAST_DAY = { year: 2026, month: 12, day: 15 };
const PROVENANCE = {
  source: "MIDAGRI, FrutiData (con datos de SISAP)",
  observedAt: LAST_DAY,
  retrievedAt: LAST_DAY,
  kind: "calculated" as const,
};

function prices(varieties: readonly [string, number, number, number][]): LimaWholesalePricesBlock {
  return {
    status: "available",
    data: {
      year: 2026,
      months: [{ year: 2026, month: 12 }],
      firstDay: { year: 2026, month: 1, day: 1 },
      lastDay: LAST_DAY,
      varieties: varieties.map(([name, month, day, pricePerKilogram]) => ({
        name,
        monthlyAverages: [pricePerKilogram],
        latestPrice: { date: LAST_DAY, pricePerKilogram },
        highestPrice: { date: { year: 2026, month, day }, pricePerKilogram },
      })),
      provenance: PROVENANCE,
    },
  };
}

const PUBLISHED: Record<LimaWholesaleCrop, LimaWholesalePricesBlock> = {
  potato: prices([
    ["Amarilla", 12, 11, 5.43],
    ["Canchán", 12, 11, 5.95],
  ]),
  lemon: prices([["Limón sutil", 4, 14, 2.14]]),
};

describe("getLimaYearlyHighNews", () => {
  it("dates each food's highest daily price of the year in Lima on the day it happened", async () => {
    const getLimaYearlyHighNews = makeGetLimaYearlyHighNews({
      getLimaWholesalePrices: async ({ crop }) => PUBLISHED[crop],
    });

    expect(await getLimaYearlyHighNews()).toEqual({
      status: "available",
      sourceName: "MIDAGRI (FrutiData)",
      items: [
        {
          type: "lima-yearly-high",
          id: "frutidata-potato-Amarilla",
          date: { year: 2026, month: 12, day: 11 },
          foodName: "Papa amarilla",
          pricePerKilogram: 5.43,
          provenance: PROVENANCE,
        },
        expect.objectContaining({ foodName: "Papa canchán", pricePerKilogram: 5.95 }),
        expect.objectContaining({
          foodName: "Limón sutil",
          date: { year: 2026, month: 4, day: 14 },
        }),
      ],
    });
  });

  it("says FrutiData could not be read when a chart is unavailable", async () => {
    const getLimaYearlyHighNews = makeGetLimaYearlyHighNews({
      getLimaWholesalePrices: async ({ crop }) =>
        crop === "lemon" ? { status: "unavailable" } : PUBLISHED.potato,
    });

    expect(await getLimaYearlyHighNews()).toEqual({
      status: "unavailable",
      sourceName: "MIDAGRI (FrutiData)",
    });
  });
});
