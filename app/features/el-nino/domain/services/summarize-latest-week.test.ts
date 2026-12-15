import { describe, expect, it } from "vitest";

import { parseCalendarDate } from "~/shared/domain/value-objects/calendar-date";

import type { WeeklySeaSurfaceAnomaly } from "../entities/weekly-sea-surface-anomaly";
import type { NinoRegion } from "../value-objects/nino-region";
import { summarizeLatestWeek } from "./summarize-latest-week";

function reading(
  region: NinoRegion,
  weekCenter: string,
  anomalyCelsius: number,
): WeeklySeaSurfaceAnomaly {
  return {
    region,
    weekCenter: parseCalendarDate(weekCenter),
    temperatureCelsius: 28 + anomalyCelsius,
    anomalyCelsius,
  };
}

describe("summarizeLatestWeek", () => {
  it("returns the latest anomaly and its change from the previous week, to one decimal", () => {
    const readings = [
      reading("nino-1-2", "2026-11-25", 5.9),
      reading("nino-1-2", "2026-12-02", 6.4),
    ];

    expect(summarizeLatestWeek(readings, "nino-1-2")).toEqual({
      region: "nino-1-2",
      weekCenter: parseCalendarDate("2026-12-02"),
      anomalyCelsius: 6.4,
      changeFromPreviousWeekCelsius: 0.5,
      changeFromFourWeeksAgo: null,
    });
  });

  it("returns the change from the week four weeks before, with that week", () => {
    const readings = [
      reading("nino-1-2", "2026-11-11", 5.4),
      reading("nino-1-2", "2026-11-18", 5.8),
      reading("nino-1-2", "2026-11-25", 5.9),
      reading("nino-1-2", "2026-12-02", 6.4),
      reading("nino-1-2", "2026-12-09", 6.4),
    ];

    expect(summarizeLatestWeek(readings, "nino-1-2")).toMatchObject({
      changeFromPreviousWeekCelsius: 0,
      changeFromFourWeeksAgo: {
        weekCenter: parseCalendarDate("2026-11-11"),
        changeCelsius: 1,
      },
    });
  });

  it("has no four-week change when that week is missing", () => {
    const readings = [
      reading("nino-1-2", "2026-11-04", 5.5),
      reading("nino-1-2", "2026-12-09", 6.4),
    ];

    expect(summarizeLatestWeek(readings, "nino-1-2")).toMatchObject({
      changeFromFourWeeksAgo: null,
    });
  });

  it("only looks at the requested region", () => {
    const readings = [
      reading("nino-3-4", "2026-11-25", 3.3),
      reading("nino-1-2", "2026-11-25", 5.9),
      reading("nino-3-4", "2026-12-02", 3.5),
      reading("nino-1-2", "2026-12-02", 6.4),
    ];

    expect(summarizeLatestWeek(readings, "nino-3-4")).toMatchObject({
      region: "nino-3-4",
      anomalyCelsius: 3.5,
      changeFromPreviousWeekCelsius: 0.2,
    });
  });

  it("finds the latest week even when readings arrive out of order", () => {
    const readings = [
      reading("nino-1-2", "2026-12-02", 6.4),
      reading("nino-1-2", "2026-11-18", 5.6),
      reading("nino-1-2", "2026-11-25", 5.9),
    ];

    expect(summarizeLatestWeek(readings, "nino-1-2")).toMatchObject({
      weekCenter: parseCalendarDate("2026-12-02"),
      changeFromPreviousWeekCelsius: 0.5,
    });
  });

  it("has no weekly change when the week before the latest one is missing", () => {
    const readings = [
      reading("nino-1-2", "2026-11-18", 5.6),
      reading("nino-1-2", "2026-12-02", 6.4),
    ];

    expect(summarizeLatestWeek(readings, "nino-1-2")).toMatchObject({
      anomalyCelsius: 6.4,
      changeFromPreviousWeekCelsius: null,
    });
  });

  it("returns nothing when the region has no readings", () => {
    expect(summarizeLatestWeek([reading("nino-3-4", "2026-12-02", 3.5)], "nino-1-2")).toBeNull();
  });
});
