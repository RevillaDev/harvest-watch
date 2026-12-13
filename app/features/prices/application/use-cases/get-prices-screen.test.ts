import { describe, expect, it } from "vitest";

import { makeGetPricesScreen } from "./get-prices-screen";
import type { RegionalPrices } from "./get-regional-prices";

const TODAY = { year: 2026, month: 12, day: 13 };

const JUNIN_PRICES: RegionalPrices = {
  region: { code: "120000", name: "Junín" },
  months: [
    { year: 2026, month: 10 },
    { year: 2026, month: 11 },
    { year: 2026, month: 12 },
  ],
  foods: [],
  provenance: {
    source: "MIDAGRI, SISAP",
    observedAt: TODAY,
    retrievedAt: TODAY,
    kind: "official",
  },
};

describe("getPricesScreen", () => {
  it("gives the chosen region, every region to choose from and its prices", async () => {
    const requests: unknown[] = [];
    const getPricesScreen = makeGetPricesScreen({
      getRegionalPrices: async (input) => {
        requests.push(input);
        return JUNIN_PRICES;
      },
    });

    const screen = await getPricesScreen({ regionCode: "120000", today: TODAY });

    expect(screen.region).toEqual({ code: "120000", name: "Junín" });
    expect(screen.regions).toHaveLength(28);
    expect(screen.regionalPrices).toEqual({ status: "available", data: JUNIN_PRICES });
    expect(requests).toEqual([{ regionCode: "120000", today: TODAY }]);
  });

  it("names Lima when the requested region is unknown", async () => {
    const getPricesScreen = makeGetPricesScreen({
      getRegionalPrices: async () => JUNIN_PRICES,
    });

    const screen = await getPricesScreen({ regionCode: "lima", today: TODAY });

    expect(screen.region).toEqual({ code: "150000", name: "Lima" });
  });

  it("still answers, without prices, when SISAP fails", async () => {
    const getPricesScreen = makeGetPricesScreen({
      getRegionalPrices: () => Promise.reject(new Error("SISAP did not answer")),
    });

    const screen = await getPricesScreen({ regionCode: "120000", today: TODAY });

    expect(screen.region).toEqual({ code: "120000", name: "Junín" });
    expect(screen.regionalPrices).toEqual({ status: "unavailable" });
  });
});
