import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";

import { type ScreenBlock, toScreenBlock } from "./get-el-nino-today";
import type { LatestOceanAnomalies } from "./get-latest-ocean-anomalies";
import type { LatestOceanicNinoIndex } from "./get-latest-oceanic-nino-index";

export type OceanKeyFigures = Readonly<{
  latestAnomalies: ScreenBlock<LatestOceanAnomalies>;
  oceanicNinoIndex: ScreenBlock<LatestOceanicNinoIndex>;
}>;

type Dependencies = {
  getLatestOceanAnomalies: (input: { today: CalendarDate }) => Promise<LatestOceanAnomalies>;
  getLatestOceanicNinoIndex: (input: {
    strongestPastEventCount: number;
  }) => Promise<LatestOceanicNinoIndex>;
  strongestPastEventCount: number;
};

export function makeGetOceanKeyFigures({
  getLatestOceanAnomalies,
  getLatestOceanicNinoIndex,
  strongestPastEventCount,
}: Dependencies) {
  return async function getOceanKeyFigures({
    today,
  }: {
    today: CalendarDate;
  }): Promise<OceanKeyFigures> {
    const [latestAnomalies, oceanicNinoIndex] = await Promise.all([
      toScreenBlock(getLatestOceanAnomalies({ today })),
      toScreenBlock(getLatestOceanicNinoIndex({ strongestPastEventCount })),
    ]);
    return { latestAnomalies, oceanicNinoIndex };
  };
}
