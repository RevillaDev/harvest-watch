import { describe, expect, it } from "vitest";

import {
  calculateMultipleOfNormal,
  findLastDayWithRainfall,
  sumRainfallBetween,
} from "./rainfall-totals";

const DAYS = [
  { date: { year: 2026, month: 12, day: 5 }, precipitationMillimeters: 12.5 },
  { date: { year: 2026, month: 12, day: 6 }, precipitationMillimeters: 23.4 },
  { date: { year: 2026, month: 12, day: 7 }, precipitationMillimeters: 8.2 },
  { date: { year: 2026, month: 12, day: 8 }, precipitationMillimeters: null },
];

describe("findLastDayWithRainfall", () => {
  it("gives the last day the source has a value for, even a dry one", () => {
    expect(findLastDayWithRainfall(DAYS)).toEqual({ year: 2026, month: 12, day: 7 });
    expect(findLastDayWithRainfall([{ date: DAYS[0].date, precipitationMillimeters: 0 }])).toEqual(
      DAYS[0].date,
    );
  });

  it("gives null when no day has a value", () => {
    expect(findLastDayWithRainfall([DAYS[3]])).toBeNull();
  });
});

describe("sumRainfallBetween", () => {
  it("adds the rain of every day of the period, both ends included", () => {
    expect(
      sumRainfallBetween(
        DAYS,
        { year: 2026, month: 12, day: 6 },
        { year: 2026, month: 12, day: 7 },
      ),
    ).toBeCloseTo(31.6, 6);
  });

  it("gives null when a day of the period is missing or has no value", () => {
    expect(
      sumRainfallBetween(
        DAYS,
        { year: 2026, month: 12, day: 7 },
        { year: 2026, month: 12, day: 8 },
      ),
    ).toBeNull();
    expect(
      sumRainfallBetween(
        DAYS,
        { year: 2026, month: 12, day: 4 },
        { year: 2026, month: 12, day: 5 },
      ),
    ).toBeNull();
  });
});

describe("calculateMultipleOfNormal", () => {
  it("says how many times the normal rain fell", () => {
    expect(calculateMultipleOfNormal(535, 13)).toBeCloseTo(41.15, 2);
  });

  it("gives null when the normal is zero", () => {
    expect(calculateMultipleOfNormal(4, 0)).toBeNull();
  });
});
