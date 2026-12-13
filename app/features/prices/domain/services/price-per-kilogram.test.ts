import { describe, expect, it } from "vitest";

import { calculatePriceVariationPercentage, convertToPricePerKilogram } from "./price-per-kilogram";

describe("convertToPricePerKilogram", () => {
  it("divides the published price by the kilograms of its unit, rounded to the cent", () => {
    expect(convertToPricePerKilogram(124.75, 50)).toBe(2.5);
    expect(convertToPricePerKilogram(184.66, 50)).toBe(3.69);
    expect(convertToPricePerKilogram(3.1, 1)).toBe(3.1);
  });
});

describe("calculatePriceVariationPercentage", () => {
  it("compares the current price with the previous one", () => {
    expect(calculatePriceVariationPercentage(1.51, 3.1)).toBeCloseTo(105.3, 1);
    expect(calculatePriceVariationPercentage(100.83, 124.75)).toBeCloseTo(23.72, 2);
    expect(calculatePriceVariationPercentage(4, 3)).toBe(-25);
  });

  it("has no variation when a price is missing or the previous one is zero", () => {
    expect(calculatePriceVariationPercentage(null, 3.1)).toBeNull();
    expect(calculatePriceVariationPercentage(1.51, null)).toBeNull();
    expect(calculatePriceVariationPercentage(0, 3.1)).toBeNull();
  });
});
