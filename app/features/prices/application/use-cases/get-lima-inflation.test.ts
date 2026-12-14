import { describe, expect, it } from "vitest";

import type {
  MonthlyConsumerPrices,
  PublishedConsumerPrices,
} from "../../domain/ports/lima-consumer-price-repository";
import { makeGetLimaInflation } from "./get-lima-inflation";

const TODAY = { year: 2026, month: 12, day: 14 };

const BCRP = {
  source: "BCRP, BCRPData",
  observedAt: { year: 2026, month: 11, day: 30 },
  retrievedAt: TODAY,
  kind: "official" as const,
};

function monthOfPrices(
  month: number,
  twelveMonthInflationPercentage: number | null,
  foodAndBeveragesIndex: number | null,
): MonthlyConsumerPrices {
  return { month: { year: 2026, month }, twelveMonthInflationPercentage, foodAndBeveragesIndex };
}

function getLimaInflationFrom(months: MonthlyConsumerPrices[]) {
  const requests: unknown[] = [];
  const getLimaInflation = makeGetLimaInflation({
    limaConsumerPriceRepository: {
      fetchMonthlyConsumerPrices: async (range): Promise<PublishedConsumerPrices> => {
        requests.push(range);
        return { months, provenance: BCRP };
      },
    },
  });
  return { requests, inflation: getLimaInflation({ today: TODAY }) };
}

describe("getLimaInflation", () => {
  it("gives the inflation of the latest month and how much food rose in that month", async () => {
    const { inflation, requests } = getLimaInflationFrom([
      monthOfPrices(9, 4.55, 126.74),
      monthOfPrices(10, 5.25, 128.04),
      monthOfPrices(11, 6.27, 130.97),
    ]);

    const result = await inflation;
    if (result.status !== "available") {
      throw new Error("expected the inflation");
    }
    expect(result.data.month).toEqual({ year: 2026, month: 11 });
    expect(result.data.twelveMonthInflationPercentage).toBe(6.27);
    expect(result.data.targetComparison).toBe("above");
    expect(result.data.foodAndBeveragesMonthlyChangePercentage).toBeCloseTo(2.2883, 4);
    expect(requests).toEqual([
      { from: { year: 2026, month: 9 }, until: { year: 2026, month: 12 } },
    ]);
  });

  it("labels the food change as calculated from the official index", async () => {
    const result = await getLimaInflationFrom([monthOfPrices(10, 5.25, 128.04)]).inflation;

    expect(result).toMatchObject({
      status: "available",
      data: { provenance: { ...BCRP, kind: "official" }, foodChangeKind: "calculated" },
    });
  });

  it("skips a last month without inflation and gives no food change without the month before", async () => {
    const result = await getLimaInflationFrom([
      monthOfPrices(9, 4.55, null),
      monthOfPrices(10, 5.25, 128.04),
      monthOfPrices(11, null, 130.97),
    ]).inflation;

    expect(result).toMatchObject({
      status: "available",
      data: {
        month: { year: 2026, month: 10 },
        twelveMonthInflationPercentage: 5.25,
        foodAndBeveragesMonthlyChangePercentage: null,
      },
    });
  });

  it("is unavailable when the BCRP cannot be read or has no inflation", async () => {
    const failing = makeGetLimaInflation({
      limaConsumerPriceRepository: {
        fetchMonthlyConsumerPrices: () => Promise.reject(new Error("bot check page")),
      },
    });

    expect(await failing({ today: TODAY })).toEqual({ status: "unavailable" });
    expect(await getLimaInflationFrom([monthOfPrices(11, null, 130.97)]).inflation).toEqual({
      status: "unavailable",
    });
  });
});
