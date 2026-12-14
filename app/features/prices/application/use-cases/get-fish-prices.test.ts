import { describe, expect, it } from "vitest";

import type { FishPrice } from "../../domain/entities/fish-price";
import { makeGetFishPrices } from "./get-fish-prices";

function fishPrice(overrides: Partial<FishPrice>): FishPrice {
  return {
    species: "Bonito",
    market: "Mercado mayorista pesquero",
    marketLevel: "wholesale",
    pricePerKilogram: 9.5,
    observedOn: { year: 2026, month: 12, day: 12 },
    source: "Fuente oficial de ejemplo",
    documentUrl: "https://example.gob.pe/boletin.pdf",
    transcribedOn: { year: 2026, month: 12, day: 14 },
    ...overrides,
  };
}

describe("getFishPrices", () => {
  it("gives the prices of the latest day recorded, cheapest species last", async () => {
    const getFishPrices = makeGetFishPrices({
      fishPriceRepository: {
        fetchFishPrices: async () => [
          fishPrice({ observedOn: { year: 2026, month: 12, day: 5 }, pricePerKilogram: 7 }),
          fishPrice({ species: "Jurel", pricePerKilogram: 6 }),
          fishPrice({}),
        ],
      },
    });

    const result = await getFishPrices();

    if (result.status !== "available") throw new Error("expected fish prices");
    expect(result.data.prices.map((price) => [price.species, price.pricePerKilogram])).toEqual([
      ["Bonito", 9.5],
      ["Jurel", 6],
    ]);
    expect(result.data.documentUrl).toBe("https://example.gob.pe/boletin.pdf");
    expect(result.data.provenance).toEqual({
      source: "Fuente oficial de ejemplo",
      observedAt: { year: 2026, month: 12, day: 12 },
      retrievedAt: { year: 2026, month: 12, day: 14 },
      kind: "official",
    });
  });

  it("says nothing was recorded, and is unavailable on a bad record", async () => {
    const empty = makeGetFishPrices({ fishPriceRepository: { fetchFishPrices: async () => [] } });
    const broken = makeGetFishPrices({
      fishPriceRepository: {
        fetchFishPrices: async () => {
          throw new Error("invalid");
        },
      },
    });

    expect(await empty()).toEqual({ status: "not-recorded" });
    expect(await broken()).toEqual({ status: "unavailable" });
  });
});
