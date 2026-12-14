import { describe, expect, it } from "vitest";

import { resolveKeyFood, resolveMarketLevel } from "./price-filters";

describe("resolveKeyFood", () => {
  it("finds a key food by its SISAP product code", () => {
    expect(resolveKeyFood("0611")).toEqual({ productCode: "0611", name: "Limón" });
  });

  it("means every food when the code is missing or unknown", () => {
    expect(resolveKeyFood(null)).toBeNull();
    expect(resolveKeyFood("9999")).toBeNull();
  });
});

describe("resolveMarketLevel", () => {
  it("reads the market level from its Spanish search value", () => {
    expect(resolveMarketLevel("mayorista")).toBe("wholesale");
    expect(resolveMarketLevel("minorista")).toBe("retail");
  });

  it("means both levels when the value is missing or unknown", () => {
    expect(resolveMarketLevel(null)).toBeNull();
    expect(resolveMarketLevel("wholesale")).toBeNull();
  });
});
