import { describe, expect, it } from "vitest";

import { classifyPriceRisk } from "./price-risk";

describe("classifyPriceRisk", () => {
  it("rates the rise against the previous month with the developer's thresholds", () => {
    expect(classifyPriceRisk(79.77)).toBe("very-high");
    expect(classifyPriceRisk(50)).toBe("very-high");
    expect(classifyPriceRisk(49.99)).toBe("high");
    expect(classifyPriceRisk(20)).toBe("high");
    expect(classifyPriceRisk(19.99)).toBe("watch");
    expect(classifyPriceRisk(5)).toBe("watch");
    expect(classifyPriceRisk(4.99)).toBe("stable");
  });

  it("calls stable a price that fell", () => {
    expect(classifyPriceRisk(-12.4)).toBe("stable");
  });
});
