import { describe, expect, it } from "vitest";

import { addMonths, monthOf } from "./calendar-month";

describe("calendar month", () => {
  it("takes the month of a calendar date", () => {
    expect(monthOf({ year: 2026, month: 12, day: 13 })).toEqual({ year: 2026, month: 12 });
  });

  it("moves back and forward across years", () => {
    expect(addMonths({ year: 2026, month: 1 }, -2)).toEqual({ year: 2025, month: 11 });
    expect(addMonths({ year: 2026, month: 12 }, 1)).toEqual({ year: 2027, month: 1 });
    expect(addMonths({ year: 2026, month: 12 }, -2)).toEqual({ year: 2026, month: 10 });
  });
});
