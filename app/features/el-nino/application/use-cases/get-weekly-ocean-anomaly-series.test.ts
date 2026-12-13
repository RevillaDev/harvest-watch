import { describe, expect, it } from "vitest";

import { parseCalendarDate } from "~/shared/domain/value-objects/calendar-date";
import { createDataProvenance } from "~/shared/domain/value-objects/data-provenance";

import type { WeeklySeaSurfaceAnomaly } from "../../domain/entities/weekly-sea-surface-anomaly";
import type { NinoRegion } from "../../domain/value-objects/nino-region";
import { makeGetWeeklyOceanAnomalySeries } from "./get-weekly-ocean-anomaly-series";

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

describe("getWeeklyOceanAnomalySeries", () => {
  it("returns one chronological series per region for the requested year, with its source", async () => {
    const readings = [
      reading("nino-1-2", "2025-12-31", 1.2),
      reading("nino-1-2", "2026-01-14", 1.9),
      reading("nino-3-4", "2026-01-07", 0.1),
      reading("nino-1-2", "2026-01-07", 1.5),
      reading("nino-3-4", "2026-01-14", 0.2),
    ];
    const getWeeklyOceanAnomalySeries = makeGetWeeklyOceanAnomalySeries({
      weeklyAnomalyRepository: {
        fetchWeeklyAnomalies: async () => ({ readings, provenance: NOAA_WEEKLY }),
      },
    });

    const result = await getWeeklyOceanAnomalySeries({ year: 2026 });

    expect(result).toEqual({
      series: [
        {
          region: "nino-1-2",
          points: [
            { weekCenter: parseCalendarDate("2026-01-07"), anomalyCelsius: 1.5 },
            { weekCenter: parseCalendarDate("2026-01-14"), anomalyCelsius: 1.9 },
          ],
        },
        {
          region: "nino-3-4",
          points: [
            { weekCenter: parseCalendarDate("2026-01-07"), anomalyCelsius: 0.1 },
            { weekCenter: parseCalendarDate("2026-01-14"), anomalyCelsius: 0.2 },
          ],
        },
      ],
      provenance: NOAA_WEEKLY,
    });
  });
});
