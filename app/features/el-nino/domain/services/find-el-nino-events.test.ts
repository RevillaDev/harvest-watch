import { describe, expect, it } from "vitest";

import {
  ONI_SEASON_CODES,
  type OceanicNinoIndexSeason,
  type OniSeasonCode,
} from "../entities/oceanic-nino-index-season";
import { findElNinoEvents } from "./find-el-nino-events";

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

describe("findElNinoEvents", () => {
  it("finds an event when five consecutive seasons are at or above +0.5 °C", () => {
    const seasons = seasonsFrom("MJJ", 1997, [0.2, 0.5, 0.9, 1.4, 1.2, 0.7, 0.3]);

    expect(findElNinoEvents(seasons)).toEqual([
      {
        firstSeason: { season: "JJA", year: 1997, anomalyCelsius: 0.5 },
        lastSeason: { season: "OND", year: 1997, anomalyCelsius: 0.7 },
        peakSeason: { season: "ASO", year: 1997, anomalyCelsius: 1.4 },
        isOngoing: false,
      },
    ]);
  });

  it("does not count four warm seasons as an event", () => {
    const seasons = seasonsFrom("MJJ", 2019, [0.1, 0.6, 0.8, 0.7, 0.6, 0.2]);

    expect(findElNinoEvents(seasons)).toEqual([]);
  });

  it("keeps two warm runs apart when a cooler season separates them", () => {
    const seasons = seasonsFrom(
      "DJF",
      2014,
      [0.6, 0.7, 0.8, 0.9, 1.0, 0.4, 0.5, 0.6, 1.1, 2.0, 2.4, 2.6],
    );

    const events = findElNinoEvents(seasons);

    expect(events.map((event) => event.peakSeason)).toEqual([
      { season: "AMJ", year: 2014, anomalyCelsius: 1.0 },
      { season: "NDJ", year: 2014, anomalyCelsius: 2.6 },
    ]);
  });

  it("marks the event that reaches the latest season as ongoing", () => {
    const seasons = seasonsFrom("MAM", 2026, [0.46, 0.95, 1.39, 1.8, 2.16, 2.51, 2.73]);

    expect(findElNinoEvents(seasons)).toEqual([
      {
        firstSeason: { season: "AMJ", year: 2026, anomalyCelsius: 0.95 },
        lastSeason: { season: "SON", year: 2026, anomalyCelsius: 2.73 },
        peakSeason: { season: "SON", year: 2026, anomalyCelsius: 2.73 },
        isOngoing: true,
      },
    ]);
  });
});
