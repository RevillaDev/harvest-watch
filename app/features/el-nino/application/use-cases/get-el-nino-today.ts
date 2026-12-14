import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";

import type { EnfenStatus } from "./get-enfen-status";
import type { LatestOceanAnomalies } from "./get-latest-ocean-anomalies";
import type { RainRiskScenarios } from "./get-rain-risk-scenarios";
import type { StrongestElNinoEvents } from "./get-strongest-el-nino-events";
import type { WeeklyOceanAnomalySeries } from "./get-weekly-ocean-anomaly-series";

export type ScreenBlock<Data> =
  Readonly<{ status: "available"; data: Data }> | Readonly<{ status: "unavailable" }>;

export type ElNinoToday = Readonly<{
  year: number;
  latestAnomalies: ScreenBlock<LatestOceanAnomalies>;
  weeklySeries: ScreenBlock<WeeklyOceanAnomalySeries>;
  strongestEvents: ScreenBlock<StrongestElNinoEvents>;
  enfenStatus: ScreenBlock<EnfenStatus>;
  rainRiskScenarios: ScreenBlock<RainRiskScenarios>;
}>;

type Dependencies = {
  getLatestOceanAnomalies: (input: { today: CalendarDate }) => Promise<LatestOceanAnomalies>;
  getWeeklyOceanAnomalySeries: (input: { year: number }) => Promise<WeeklyOceanAnomalySeries>;
  getStrongestElNinoEvents: (input: {
    strongestPastEventCount: number;
  }) => Promise<StrongestElNinoEvents>;
  getEnfenStatus: (input: { today: CalendarDate }) => Promise<EnfenStatus>;
  getRainRiskScenarios: (input: { today: CalendarDate }) => Promise<RainRiskScenarios>;
  strongestPastEventCount: number;
};

export function makeGetElNinoToday({
  getLatestOceanAnomalies,
  getWeeklyOceanAnomalySeries,
  getStrongestElNinoEvents,
  getEnfenStatus,
  getRainRiskScenarios,
  strongestPastEventCount,
}: Dependencies) {
  return async function getElNinoToday({ today }: { today: CalendarDate }): Promise<ElNinoToday> {
    const [latestAnomalies, weeklySeries, strongestEvents, enfenStatus, rainRiskScenarios] =
      await Promise.all([
        toScreenBlock(getLatestOceanAnomalies({ today })),
        toScreenBlock(getWeeklyOceanAnomalySeries({ year: today.year })),
        toScreenBlock(getStrongestElNinoEvents({ strongestPastEventCount })),
        toScreenBlock(getEnfenStatus({ today })),
        toScreenBlock(getRainRiskScenarios({ today })),
      ]);
    return {
      year: today.year,
      latestAnomalies,
      weeklySeries,
      strongestEvents,
      enfenStatus,
      rainRiskScenarios,
    };
  };
}

export async function toScreenBlock<Data>(read: Promise<Data>): Promise<ScreenBlock<Data>> {
  try {
    return { status: "available", data: await read };
  } catch {
    return { status: "unavailable" };
  }
}
