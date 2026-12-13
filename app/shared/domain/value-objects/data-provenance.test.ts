import { describe, expect, it } from "vitest";

import { parseCalendarDate } from "./calendar-date";
import { createDataProvenance, InvalidDataProvenanceError, isDataStale } from "./data-provenance";

const NOAA_WEEKLY = createDataProvenance({
  source: "NOAA CPC",
  referenceDate: parseCalendarDate("2026-12-02"),
  kind: "official",
});

describe("createDataProvenance", () => {
  it("keeps the source, reference date and kind of the data", () => {
    expect(NOAA_WEEKLY).toEqual({
      source: "NOAA CPC",
      referenceDate: { year: 2026, month: 12, day: 2 },
      kind: "official",
    });
  });

  it("rejects data without a source", () => {
    expect(() =>
      createDataProvenance({
        source: "  ",
        referenceDate: parseCalendarDate("2026-12-02"),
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
});
