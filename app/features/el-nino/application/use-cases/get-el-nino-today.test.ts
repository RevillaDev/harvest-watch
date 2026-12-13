import { describe, expect, it } from "vitest";

import { makeGetElNinoToday } from "./get-el-nino-today";
import type { EnfenStatus } from "./get-enfen-status";
import type { RainRiskScenarios } from "./get-rain-risk-scenarios";
import type { LatestOceanAnomalies } from "./get-latest-ocean-anomalies";
import type { StrongestElNinoEvents } from "./get-strongest-el-nino-events";
import type { WeeklyOceanAnomalySeries } from "./get-weekly-ocean-anomaly-series";

const TODAY = { year: 2026, month: 12, day: 13 };

const NOAA_PROVENANCE = {
  source: "NOAA CPC",
  observedAt: { year: 2026, month: 12, day: 2 },
  retrievedAt: TODAY,
  kind: "official",
} as const;

const LATEST_ANOMALIES: LatestOceanAnomalies = {
  regions: [],
  provenance: NOAA_PROVENANCE,
  isStale: false,
};
const WEEKLY_SERIES: WeeklyOceanAnomalySeries = { series: [], provenance: NOAA_PROVENANCE };
const STRONGEST_EVENTS: StrongestElNinoEvents = {
  events: [],
  provenance: { ...NOAA_PROVENANCE, kind: "calculated" },
};

const ENFEN_STATUS: EnfenStatus = { status: "not-recorded" };

const RAIN_RISK_SCENARIOS: RainRiskScenarios = {
  validToday: [],
  upcoming: [],
  provenance: {
    source: "CENEPRED, SIGRID",
    observedAt: TODAY,
    retrievedAt: TODAY,
    kind: "official",
  },
};

function sourceDown(): Promise<never> {
  return Promise.reject(new Error("NOAA did not answer"));
}

describe("getElNinoToday", () => {
  it("gathers every block of the screen for today's year", async () => {
    const requests: unknown[] = [];
    const getElNinoToday = makeGetElNinoToday({
      getLatestOceanAnomalies: async (input) => {
        requests.push(input);
        return LATEST_ANOMALIES;
      },
      getWeeklyOceanAnomalySeries: async (input) => {
        requests.push(input);
        return WEEKLY_SERIES;
      },
      getStrongestElNinoEvents: async (input) => {
        requests.push(input);
        return STRONGEST_EVENTS;
      },
      getEnfenStatus: async (input) => {
        requests.push(input);
        return ENFEN_STATUS;
      },
      getRainRiskScenarios: async (input) => {
        requests.push(input);
        return RAIN_RISK_SCENARIOS;
      },
      strongestPastEventCount: 4,
    });

    const elNinoToday = await getElNinoToday({ today: TODAY });

    expect(elNinoToday).toEqual({
      year: 2026,
      latestAnomalies: { status: "available", data: LATEST_ANOMALIES },
      weeklySeries: { status: "available", data: WEEKLY_SERIES },
      strongestEvents: { status: "available", data: STRONGEST_EVENTS },
      enfenStatus: { status: "available", data: ENFEN_STATUS },
      rainRiskScenarios: { status: "available", data: RAIN_RISK_SCENARIOS },
    });
    expect(requests).toEqual([
      { today: TODAY },
      { year: 2026 },
      { strongestPastEventCount: 4 },
      { today: TODAY },
      { today: TODAY },
    ]);
  });

  it("marks only the block whose source failed as unavailable", async () => {
    const getElNinoToday = makeGetElNinoToday({
      getLatestOceanAnomalies: async () => LATEST_ANOMALIES,
      getWeeklyOceanAnomalySeries: async () => WEEKLY_SERIES,
      getStrongestElNinoEvents: sourceDown,
      getEnfenStatus: async () => ENFEN_STATUS,
      getRainRiskScenarios: sourceDown,
      strongestPastEventCount: 4,
    });

    const elNinoToday = await getElNinoToday({ today: TODAY });

    expect(elNinoToday.latestAnomalies).toEqual({ status: "available", data: LATEST_ANOMALIES });
    expect(elNinoToday.weeklySeries).toEqual({ status: "available", data: WEEKLY_SERIES });
    expect(elNinoToday.strongestEvents).toEqual({ status: "unavailable" });
    expect(elNinoToday.enfenStatus).toEqual({ status: "available", data: ENFEN_STATUS });
    expect(elNinoToday.rainRiskScenarios).toEqual({ status: "unavailable" });
  });

  it("still answers when every source failed", async () => {
    const getElNinoToday = makeGetElNinoToday({
      getLatestOceanAnomalies: sourceDown,
      getWeeklyOceanAnomalySeries: sourceDown,
      getStrongestElNinoEvents: sourceDown,
      getEnfenStatus: sourceDown,
      getRainRiskScenarios: sourceDown,
      strongestPastEventCount: 4,
    });

    expect(await getElNinoToday({ today: TODAY })).toEqual({
      year: 2026,
      latestAnomalies: { status: "unavailable" },
      weeklySeries: { status: "unavailable" },
      strongestEvents: { status: "unavailable" },
      enfenStatus: { status: "unavailable" },
      rainRiskScenarios: { status: "unavailable" },
    });
  });
});
