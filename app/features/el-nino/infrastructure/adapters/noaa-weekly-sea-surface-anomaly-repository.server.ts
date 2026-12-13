import type { Clock } from "~/shared/domain/ports/clock";
import { createDataProvenance } from "~/shared/domain/value-objects/data-provenance";
import type { HttpClient } from "~/shared/infrastructure/http/http-client";

import type { WeeklySeaSurfaceAnomalyRepository } from "../../domain/ports/weekly-sea-surface-anomaly-repository";
import { parseNoaaWeeklySeaSurfaceText } from "../mappers/noaa-weekly-sea-surface-text";
import { NOAA_CPC_SOURCE } from "../noaa-cpc-source";

export const NOAA_WEEKLY_SEA_SURFACE_TEMPERATURE_URL =
  "https://www.cpc.ncep.noaa.gov/data/indices/wksst9120.for";

type Dependencies = {
  httpClient: HttpClient;
  clock: Clock;
};

export function createNoaaWeeklySeaSurfaceAnomalyRepository({
  httpClient,
  clock,
}: Dependencies): WeeklySeaSurfaceAnomalyRepository {
  return {
    async fetchWeeklyAnomalies() {
      const text = await httpClient.getText(NOAA_WEEKLY_SEA_SURFACE_TEMPERATURE_URL);
      const { readings, latestWeekCenter } = parseNoaaWeeklySeaSurfaceText(text);
      return {
        readings,
        provenance: createDataProvenance({
          source: NOAA_CPC_SOURCE,
          observedAt: latestWeekCenter,
          retrievedAt: clock.today(),
          kind: "official",
        }),
      };
    },
  };
}
