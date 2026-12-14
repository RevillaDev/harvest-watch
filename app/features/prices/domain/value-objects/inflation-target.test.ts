import { describe, expect, it } from "vitest";

import { BCRP_INFLATION_TARGET, compareWithInflationTarget } from "./inflation-target";

describe("compareWithInflationTarget", () => {
  it("compares with the BCRP target range of 1 % to 3 %", () => {
    expect(BCRP_INFLATION_TARGET).toEqual({ lowestPercentage: 1, highestPercentage: 3 });
    expect(compareWithInflationTarget(6.27)).toBe("above");
    expect(compareWithInflationTarget(3)).toBe("within");
    expect(compareWithInflationTarget(1)).toBe("within");
    expect(compareWithInflationTarget(0.9)).toBe("below");
  });
});
