import { describe, expect, it } from "vitest";

import { formatDateTimeInLima, formatMonthName, formatShortDate } from "./format-date";

describe("formatShortDate", () => {
  it("writes the day, the short Spanish month and the year", () => {
    expect(formatShortDate({ year: 2026, month: 12, day: 2 })).toBe("2 dic 2026");
  });

  it("abbreviates September as 'set', as used in Peru", () => {
    expect(formatShortDate({ year: 1981, month: 9, day: 2 })).toBe("2 set 1981");
  });
});

describe("formatMonthName", () => {
  it("writes the full Spanish month name with a capital letter", () => {
    expect(formatMonthName(12)).toBe("Diciembre");
    expect(formatMonthName(9)).toBe("Setiembre");
  });

  it("writes a moment as the date and time in Lima", () => {
    expect(formatDateTimeInLima(Date.UTC(2026, 11, 14, 14, 5))).toBe("14 dic 2026, 09:05");
    expect(formatDateTimeInLima(Date.UTC(2026, 11, 15, 3, 30))).toBe("14 dic 2026, 22:30");
  });
});
