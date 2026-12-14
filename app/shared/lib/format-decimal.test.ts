import { describe, expect, it } from "vitest";

import { formatDecimal, formatGroupedDecimal, formatSignedDecimal } from "./format-decimal";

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

describe("formatGroupedDecimal", () => {
  it("separates thousands with a non-breaking space", () => {
    expect(formatGroupedDecimal(9352, 0)).toBe("9\u00a0352");
    expect(formatGroupedDecimal(570312, 0)).toBe("570\u00a0312");
    expect(formatGroupedDecimal(1234567, 0)).toBe("1\u00a0234\u00a0567");
  });

  it("rounds first and keeps the decimal comma", () => {
    expect(formatGroupedDecimal(62433.45, 0)).toBe("62\u00a0433");
    expect(formatGroupedDecimal(11753.81, 1)).toBe("11\u00a0753,8");
    expect(formatGroupedDecimal(999.96, 1)).toBe("1\u00a0000,0");
  });

  it("leaves numbers under a thousand alone", () => {
    expect(formatGroupedDecimal(94, 0)).toBe("94");
    expect(formatGroupedDecimal(0.202, 1)).toBe("0,2");
  });
});
