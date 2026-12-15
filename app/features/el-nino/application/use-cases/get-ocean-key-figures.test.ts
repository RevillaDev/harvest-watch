import { describe, expect, it } from "vitest";

import { makeGetOceanKeyFigures } from "./get-ocean-key-figures";
import type { LatestOceanAnomalies } from "./get-latest-ocean-anomalies";
import type { LatestOceanicNinoIndex } from "./get-latest-oceanic-nino-index";

const TODAY = { year: 2026, month: 12, day: 14 };

const PROVENANCE = {
  source: "NOAA CPC",
  observedAt: { year: 2026, month: 12, day: 9 },
  retrievedAt: TODAY,
  kind: "official" as const,
};

const LATEST_ANOMALIES: LatestOceanAnomalies = {
  regions: [
    {
      region: "nino-1-2",
      weekCenter: { year: 2026, month: 12, day: 9 },
      anomalyCelsius: 6.4,
      changeFromPreviousWeekCelsius: 0,
      changeFromFourWeeksAgo: null,
    },
  ],
  provenance: PROVENANCE,
  isStale: false,
};

const LATEST_ONI: LatestOceanicNinoIndex = {
  latestSeason: { season: "SON", year: 2026, anomalyCelsius: 2.73 },
  strength: "very-strong-el-nino",
  strongestPastEvents: [],
  provenance: PROVENANCE,
};

describe("getOceanKeyFigures", () => {
  it("reads both figures as of today and asks for the strongest past peaks", async () => {
    const requests: unknown[] = [];
    const getOceanKeyFigures = makeGetOceanKeyFigures({
      getLatestOceanAnomalies: async (input) => {
        requests.push(input);
        return LATEST_ANOMALIES;
      },
      getLatestOceanicNinoIndex: async (input) => {
        requests.push(input);
        return LATEST_ONI;
      },
      strongestPastEventCount: 2,
    });

    expect(await getOceanKeyFigures({ today: TODAY })).toEqual({
      latestAnomalies: { status: "available", data: LATEST_ANOMALIES },
      oceanicNinoIndex: { status: "available", data: LATEST_ONI },
    });
    expect(requests).toEqual([{ today: TODAY }, { strongestPastEventCount: 2 }]);
  });

  it("keeps one figure when the other source fails", async () => {
    const getOceanKeyFigures = makeGetOceanKeyFigures({
      getLatestOceanAnomalies: () => Promise.reject(new Error("NOAA weekly file is down")),
      getLatestOceanicNinoIndex: async () => LATEST_ONI,
      strongestPastEventCount: 2,
    });

    expect(await getOceanKeyFigures({ today: TODAY })).toEqual({
      latestAnomalies: { status: "unavailable" },
      oceanicNinoIndex: { status: "available", data: LATEST_ONI },
    });
  });
});
