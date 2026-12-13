import { createSystemClock } from "~/shared/infrastructure/clock/system-clock.server";
import { createFetchHttpClient } from "~/shared/infrastructure/http/fetch-http-client.server";

import { makeGetLatestOceanAnomalies } from "./application/use-cases/get-latest-ocean-anomalies";
import { makeGetWeeklyOceanAnomalySeries } from "./application/use-cases/get-weekly-ocean-anomaly-series";
import { createNoaaWeeklySeaSurfaceAnomalyRepository } from "./infrastructure/adapters/noaa-weekly-sea-surface-anomaly-repository.server";

const clock = createSystemClock();
const httpClient = createFetchHttpClient();

const weeklyAnomalyRepository = createNoaaWeeklySeaSurfaceAnomalyRepository({ httpClient, clock });

const getLatestOceanAnomaliesAsOf = makeGetLatestOceanAnomalies({ weeklyAnomalyRepository });
const getWeeklyOceanAnomalySeriesOfYear = makeGetWeeklyOceanAnomalySeries({
  weeklyAnomalyRepository,
});

export function getLatestOceanAnomalies() {
  return getLatestOceanAnomaliesAsOf({ today: clock.today() });
}

export async function getWeeklyOceanAnomalySeriesOfCurrentYear() {
  const { year } = clock.today();
  return { year, weeklySeries: await getWeeklyOceanAnomalySeriesOfYear({ year }) };
}
