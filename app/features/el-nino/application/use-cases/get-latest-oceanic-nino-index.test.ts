import { describe, expect, it } from "vitest";

import { parseCalendarDate } from "~/shared/domain/value-objects/calendar-date";
import { createDataProvenance } from "~/shared/domain/value-objects/data-provenance";

import {
  ONI_SEASON_CODES,
  type OceanicNinoIndexSeason,
  type OniSeasonCode,
} from "../../domain/entities/oceanic-nino-index-season";
import { makeGetLatestOceanicNinoIndex } from "./get-latest-oceanic-nino-index";

const NOAA_ONI = createDataProvenance({
  source: "NOAA CPC",
  observedAt: parseCalendarDate("2026-11-30"),
  retrievedAt: parseCalendarDate("2026-12-14"),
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

const PAST_SEASONS = [
  ...seasonsFrom("MJJ", 1990, [0.0, 0.6, 1.0, 0.8, 0.7, 0.6, 0.0]),
  ...seasonsFrom("MJJ", 1997, [0.0, 0.9, 1.6, 2.37, 1.4, 0.8, 0.0]),
  ...seasonsFrom("MJJ", 2015, [0.0, 0.7, 1.1, 2.59, 1.2, 0.9, 0.0]),
];

function getLatestOceanicNinoIndexFrom(seasons: OceanicNinoIndexSeason[]) {
  return makeGetLatestOceanicNinoIndex({
    oceanicNinoIndexRepository: { fetchSeasons: async () => ({ seasons, provenance: NOAA_ONI }) },
  })({ strongestPastEventCount: 2 });
}

describe("getLatestOceanicNinoIndex", () => {
  it("gives the latest season with the strongest past El Niño peaks, oldest first", async () => {
    const latest = await getLatestOceanicNinoIndexFrom([
      ...PAST_SEASONS,
      ...seasonsFrom("MAM", 2026, [0.46, 0.95, 1.39, 1.8, 2.16, 2.51, 2.73]),
    ]);

    expect(latest.latestSeason).toEqual({ season: "SON", year: 2026, anomalyCelsius: 2.73 });
    expect(latest.strength).toBe("very-strong-el-nino");
    expect(latest.strongestPastEvents.map(({ peakSeason }) => peakSeason)).toEqual([
      { season: "ASO", year: 1997, anomalyCelsius: 2.37 },
      { season: "ASO", year: 2015, anomalyCelsius: 2.59 },
    ]);
  });

  it("gives the latest season also when it is not part of an El Niño", async () => {
    const latest = await getLatestOceanicNinoIndexFrom([
      ...PAST_SEASONS,
      ...seasonsFrom("JJA", 2026, [-0.2, 0.1]),
    ]);

    expect(latest.latestSeason).toEqual({ season: "JAS", year: 2026, anomalyCelsius: 0.1 });
    expect(latest.strongestPastEvents).toHaveLength(2);
  });

  it("keeps the NOAA provenance: the index value is official", async () => {
    const latest = await getLatestOceanicNinoIndexFrom(PAST_SEASONS);

    expect(latest.provenance).toEqual(NOAA_ONI);
  });
});
