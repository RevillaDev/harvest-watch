import { describe, expect, it } from "vitest";

import { parseCalendarDate } from "~/shared/domain/value-objects/calendar-date";
import { createDataProvenance } from "~/shared/domain/value-objects/data-provenance";

import type { WeeklySeaSurfaceAnomaly } from "../../domain/entities/weekly-sea-surface-anomaly";
import type { WeeklySeaSurfaceAnomalyRepository } from "../../domain/ports/weekly-sea-surface-anomaly-repository";
import type { NinoRegion } from "../../domain/value-objects/nino-region";
import { makeGetLatestOceanAnomalies } from "./get-latest-ocean-anomalies";

const NOAA_WEEKLY = createDataProvenance({
  source: "NOAA CPC",
  observedAt: parseCalendarDate("2026-12-02"),
  retrievedAt: parseCalendarDate("2026-12-13"),
  kind: "official",
});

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

function inMemoryRepository(
  readings: WeeklySeaSurfaceAnomaly[],
): WeeklySeaSurfaceAnomalyRepository {
  return { fetchWeeklyAnomalies: async () => ({ readings, provenance: NOAA_WEEKLY }) };
}

const DECEMBER_READINGS = [
  reading("nino-1-2", "2026-11-25", 5.9),
  reading("nino-3-4", "2026-11-25", 3.3),
  reading("nino-1-2", "2026-12-02", 6.4),
  reading("nino-3-4", "2026-12-02", 3.5),
];

describe("getLatestOceanAnomalies", () => {
  it("summarizes the latest week of Niño 1+2 and Niño 3.4 with the source of the data", async () => {
    const getLatestOceanAnomalies = makeGetLatestOceanAnomalies({
      weeklyAnomalyRepository: inMemoryRepository(DECEMBER_READINGS),
    });

    const result = await getLatestOceanAnomalies({ today: parseCalendarDate("2026-12-13") });

    expect(result).toEqual({
      regions: [
        {
          region: "nino-1-2",
          weekCenter: parseCalendarDate("2026-12-02"),
          anomalyCelsius: 6.4,
          changeFromPreviousWeekCelsius: 0.5,
          changeFromFourWeeksAgo: null,
        },
        {
          region: "nino-3-4",
          weekCenter: parseCalendarDate("2026-12-02"),
          anomalyCelsius: 3.5,
          changeFromPreviousWeekCelsius: 0.2,
          changeFromFourWeeksAgo: null,
        },
      ],
      provenance: NOAA_WEEKLY,
      isStale: false,
    });
  });

  it("flags the data as stale when the latest week is more than 14 days old", async () => {
    const getLatestOceanAnomalies = makeGetLatestOceanAnomalies({
      weeklyAnomalyRepository: inMemoryRepository(DECEMBER_READINGS),
    });

    const result = await getLatestOceanAnomalies({ today: parseCalendarDate("2026-12-17") });

    expect(result.isStale).toBe(true);
  });

  it("leaves out a region that has no readings", async () => {
    const getLatestOceanAnomalies = makeGetLatestOceanAnomalies({
      weeklyAnomalyRepository: inMemoryRepository([reading("nino-1-2", "2026-12-02", 6.4)]),
    });

    const result = await getLatestOceanAnomalies({ today: parseCalendarDate("2026-12-13") });

    expect(result.regions.map((summary) => summary.region)).toEqual(["nino-1-2"]);
  });
});
