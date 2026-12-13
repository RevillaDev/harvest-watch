import { describe, expect, it } from "vitest";

import {
  countDaysBetween,
  formatIsoDate,
  InvalidCalendarDateError,
  parseCalendarDate,
} from "./calendar-date";

describe("parseCalendarDate", () => {
  it("reads a day written as YYYY-MM-DD", () => {
    expect(parseCalendarDate("2026-12-02")).toEqual({ year: 2026, month: 12, day: 2 });
  });

  it("rejects a day that does not exist in the calendar", () => {
    expect(() => parseCalendarDate("2026-02-30")).toThrow(InvalidCalendarDateError);
  });

  it("rejects text that is not in YYYY-MM-DD format", () => {
    expect(() => parseCalendarDate("02/12/2026")).toThrow(InvalidCalendarDateError);
  });
});

describe("countDaysBetween", () => {
  it("counts the days from one week to the next", () => {
    expect(countDaysBetween(parseCalendarDate("2026-11-25"), parseCalendarDate("2026-12-02"))).toBe(
      7,
    );
  });

  it("counts across the end of the year", () => {
    expect(countDaysBetween(parseCalendarDate("2026-12-30"), parseCalendarDate("2027-01-02"))).toBe(
      3,
    );
  });
});

describe("formatIsoDate", () => {
  it("writes the day back as YYYY-MM-DD with leading zeros", () => {
    expect(formatIsoDate(parseCalendarDate("2027-01-02"))).toBe("2027-01-02");
  });
});
