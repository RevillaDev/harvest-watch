import { describe, expect, it } from "vitest";

import { DEFAULT_PRICE_REGION, PRICE_REGIONS, resolvePriceRegion } from "./price-region";

describe("price regions", () => {
  it("lists the 25 departments and 3 cities that SISAP publishes", () => {
    expect(PRICE_REGIONS).toHaveLength(28);
    expect(PRICE_REGIONS).toContainEqual({ code: "120000", name: "Junín" });
    expect(PRICE_REGIONS).toContainEqual({ code: "070000", name: "Callao" });
    expect(PRICE_REGIONS).toContainEqual({ code: "060801", name: "Jaén" });
  });

  it("resolves a known code and falls back to Lima otherwise", () => {
    expect(resolvePriceRegion("200000")).toEqual({ code: "200000", name: "Piura" });
    expect(resolvePriceRegion("999999")).toEqual(DEFAULT_PRICE_REGION);
    expect(resolvePriceRegion(null)).toEqual({ code: "150000", name: "Lima" });
  });
});
