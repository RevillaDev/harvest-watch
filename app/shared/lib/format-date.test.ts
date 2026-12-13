import { describe, expect, it } from "vitest";

import { formatShortDate } from "./format-date";

describe("formatShortDate", () => {
  it("writes the day, the short Spanish month and the year", () => {
    expect(formatShortDate({ year: 2026, month: 12, day: 2 })).toBe("2 dic 2026");
  });

  it("abbreviates September as 'set', as used in Peru", () => {
    expect(formatShortDate({ year: 1981, month: 9, day: 2 })).toBe("2 set 1981");
  });
});
