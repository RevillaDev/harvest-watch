import { describe, expect, it } from "vitest";

import { parseCalendarDate } from "./calendar-date";
import { createDataProvenance, InvalidDataProvenanceError, isDataStale } from "./data-provenance";

const NOAA_WEEKLY = createDataProvenance({
  source: "NOAA CPC",
  observedAt: parseCalendarDate("2026-12-02"),
  retrievedAt: parseCalendarDate("2026-12-13"),
  kind: "official",
});

describe("createDataProvenance", () => {
  it("keeps the source, the day the data describes, the day it was read and its kind", () => {
    expect(NOAA_WEEKLY).toEqual({
      source: "NOAA CPC",
      observedAt: { year: 2026, month: 12, day: 2 },
      retrievedAt: { year: 2026, month: 12, day: 13 },
      kind: "official",
    });
  });

  it("rejects data without a source", () => {
    expect(() =>
      createDataProvenance({
        source: "  ",
        observedAt: parseCalendarDate("2026-12-02"),
        retrievedAt: parseCalendarDate("2026-12-13"),
        kind: "official",
      }),
    ).toThrow(InvalidDataProvenanceError);
  });
});

describe("isDataStale", () => {
  it("is not stale on the last day of its maximum age", () => {
    expect(
      isDataStale(NOAA_WEEKLY, { today: parseCalendarDate("2026-12-16"), maxAgeInDays: 14 }),
    ).toBe(false);
  });

  it("is stale once it is older than its maximum age", () => {
    expect(
      isDataStale(NOAA_WEEKLY, { today: parseCalendarDate("2026-12-17"), maxAgeInDays: 14 }),
    ).toBe(true);
  });

  it("measures the age from the day the data describes, not from the day it was read", () => {
    const readTodayButObservedLongAgo = createDataProvenance({
      source: "NOAA CPC",
      observedAt: parseCalendarDate("2026-11-01"),
      retrievedAt: parseCalendarDate("2026-12-13"),
      kind: "official",
    });

    expect(
      isDataStale(readTodayButObservedLongAgo, {
        today: parseCalendarDate("2026-12-13"),
        maxAgeInDays: 14,
      }),
    ).toBe(true);
  });
});
