import { describe, expect, it } from "vitest";

import {
  countDaysBetween,
  formatIsoDate,
  InvalidCalendarDateError,
  parseCalendarDate,
  addDaysToDate,
  moveDateToYear,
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

describe("addDaysToDate", () => {
  it("moves a date forwards and backwards across months and years", () => {
    expect(addDaysToDate({ year: 2026, month: 12, day: 7 }, -29)).toEqual({
      year: 2026,
      month: 11,
      day: 8,
    });
    expect(addDaysToDate({ year: 2026, month: 12, day: 31 }, 1)).toEqual({
      year: 2027,
      month: 1,
      day: 1,
    });
  });
});

describe("moveDateToYear", () => {
  it("keeps the day of the year, using 28 February for 29 February in a common year", () => {
    expect(moveDateToYear({ year: 2026, month: 12, day: 7 }, 1991)).toEqual({
      year: 1991,
      month: 12,
      day: 7,
    });
    expect(moveDateToYear({ year: 2024, month: 2, day: 29 }, 1991)).toEqual({
      year: 1991,
      month: 2,
      day: 28,
    });
  });
});
