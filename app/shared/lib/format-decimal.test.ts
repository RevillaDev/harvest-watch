import { describe, expect, it } from "vitest";

import { formatDecimal, formatSignedDecimal } from "./format-decimal";

describe("formatDecimal", () => {
  it("writes the number with a decimal comma and the requested decimals", () => {
    expect(formatDecimal(28.7, 1)).toBe("28,7");
    expect(formatDecimal(2, 2)).toBe("2,00");
  });

  it("uses a true minus sign for negative values", () => {
    expect(formatDecimal(-0.6, 1)).toBe("−0,6");
  });
});

describe("formatSignedDecimal", () => {
  it("shows a plus sign before positive values", () => {
    expect(formatSignedDecimal(6.4, 1)).toBe("+6,4");
    expect(formatSignedDecimal(2.73, 2)).toBe("+2,73");
  });

  it("shows a minus sign before negative values", () => {
    expect(formatSignedDecimal(-0.6, 1)).toBe("−0,6");
  });

  it("shows no sign for zero, even when rounding a tiny value", () => {
    expect(formatSignedDecimal(0, 1)).toBe("0,0");
    expect(formatSignedDecimal(-0.04, 1)).toBe("0,0");
  });
});
