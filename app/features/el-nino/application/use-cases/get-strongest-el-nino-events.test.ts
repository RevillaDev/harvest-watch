import { describe, expect, it } from "vitest";

import { parseCalendarDate } from "~/shared/domain/value-objects/calendar-date";
import { createDataProvenance } from "~/shared/domain/value-objects/data-provenance";

import {
  ONI_SEASON_CODES,
  type OceanicNinoIndexSeason,
  type OniSeasonCode,
} from "../../domain/entities/oceanic-nino-index-season";
import { makeGetStrongestElNinoEvents } from "./get-strongest-el-nino-events";

const NOAA_ONI = createDataProvenance({
  source: "NOAA CPC",
  observedAt: parseCalendarDate("2026-11-30"),
  retrievedAt: parseCalendarDate("2026-12-13"),
  kind: "official",
});

function seasonsFrom(
  firstSeason: OniSeasonCode,
  firstYear: number,
  anomalies: number[],
): OceanicNinoIndexSeason[] {
  const firstIndex = ONI_SEASON_CODES.indexOf(firstSeason);
  return anomalies.map((anomalyCelsius, offset) => {
    const index = firstIndex + offset;
    return {
      season: ONI_SEASON_CODES[index % ONI_SEASON_CODES.length],
      year: firstYear + Math.floor(index / ONI_SEASON_CODES.length),
      anomalyCelsius,
    };
  });
}

const SEASONS = [
  ...seasonsFrom("MJJ", 1990, [0.0, 0.6, 1.0, 0.8, 0.7, 0.6, 0.0]),
  ...seasonsFrom("MJJ", 1995, [0.0, 0.9, 1.6, 2.0, 1.4, 0.8, 0.0]),
  ...seasonsFrom("MJJ", 2000, [0.0, 0.7, 1.1, 1.5, 1.2, 0.9, 0.0]),
  ...seasonsFrom("MAM", 2026, [0.46, 0.95, 1.39, 1.8, 2.16, 2.51, 2.73]),
];

describe("getStrongestElNinoEvents", () => {
  it("returns the strongest past events and the ongoing one, oldest first", async () => {
    const getStrongestElNinoEvents = makeGetStrongestElNinoEvents({
      oceanicNinoIndexRepository: {
        fetchSeasons: async () => ({ seasons: SEASONS, provenance: NOAA_ONI }),
      },
    });

    const result = await getStrongestElNinoEvents({ strongestPastEventCount: 2 });

    expect(result.events.map((event) => [event.peakSeason, event.isOngoing])).toEqual([
      [{ season: "ASO", year: 1995, anomalyCelsius: 2.0 }, false],
      [{ season: "ASO", year: 2000, anomalyCelsius: 1.5 }, false],
      [{ season: "SON", year: 2026, anomalyCelsius: 2.73 }, true],
    ]);
  });

  it("labels the comparison as calculated from the NOAA index", async () => {
    const getStrongestElNinoEvents = makeGetStrongestElNinoEvents({
      oceanicNinoIndexRepository: {
        fetchSeasons: async () => ({ seasons: SEASONS, provenance: NOAA_ONI }),
      },
    });

    const result = await getStrongestElNinoEvents({ strongestPastEventCount: 2 });

    expect(result.provenance).toEqual({
      source: "NOAA CPC",
      observedAt: parseCalendarDate("2026-11-30"),
      retrievedAt: parseCalendarDate("2026-12-13"),
      kind: "calculated",
    });
  });
});
