import { createSystemClock } from "~/shared/infrastructure/clock/system-clock.server";
import { createCachedHttpClient } from "~/shared/infrastructure/http/cached-http-client";
import { createFetchHttpClient } from "~/shared/infrastructure/http/fetch-http-client.server";

import { makeGetStrongestElNinoEvents } from "./application/use-cases/get-strongest-el-nino-events";
import { makeGetLatestOceanAnomalies } from "./application/use-cases/get-latest-ocean-anomalies";
import { makeGetWeeklyOceanAnomalySeries } from "./application/use-cases/get-weekly-ocean-anomaly-series";
import { createNoaaOceanicNinoIndexRepository } from "./infrastructure/adapters/noaa-oceanic-nino-index-repository.server";
import { createNoaaWeeklySeaSurfaceAnomalyRepository } from "./infrastructure/adapters/noaa-weekly-sea-surface-anomaly-repository.server";

const clock = createSystemClock();
const NOAA_FILES_TIME_TO_LIVE_IN_MILLISECONDS = 6 * 60 * 60 * 1000;

const httpClient = createCachedHttpClient({
  httpClient: createFetchHttpClient(),
  timeToLiveInMilliseconds: NOAA_FILES_TIME_TO_LIVE_IN_MILLISECONDS,
  now: Date.now,
});

const weeklyAnomalyRepository = createNoaaWeeklySeaSurfaceAnomalyRepository({ httpClient, clock });
const oceanicNinoIndexRepository = createNoaaOceanicNinoIndexRepository({ httpClient, clock });

const STRONGEST_PAST_EVENTS_TO_COMPARE = 4;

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

const getStrongestElNinoEvents = makeGetStrongestElNinoEvents({ oceanicNinoIndexRepository });

export function getElNinoEventsToCompare() {
  return getStrongestElNinoEvents({ strongestPastEventCount: STRONGEST_PAST_EVENTS_TO_COMPARE });
}
