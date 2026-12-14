import { describe, expect, it } from "vitest";

import { classifyOniStrength } from "./oni-strength";

describe("classifyOniStrength", () => {
  it("uses the usual NOAA strength categories for El Niño", () => {
    expect(classifyOniStrength(0.5)).toBe("weak-el-nino");
    expect(classifyOniStrength(0.99)).toBe("weak-el-nino");
    expect(classifyOniStrength(1.0)).toBe("moderate-el-nino");
    expect(classifyOniStrength(1.5)).toBe("strong-el-nino");
    expect(classifyOniStrength(2.0)).toBe("very-strong-el-nino");
    expect(classifyOniStrength(2.73)).toBe("very-strong-el-nino");
  });

  it("calls neutral what is between −0,5 and +0,5 °C and La Niña below", () => {
    expect(classifyOniStrength(0.49)).toBe("neutral");
    expect(classifyOniStrength(-0.49)).toBe("neutral");
    expect(classifyOniStrength(-0.5)).toBe("la-nina");
  });
});
