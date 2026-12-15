import { createSystemClock } from "~/shared/infrastructure/clock/system-clock.server";
import { createCachedHttpClient } from "~/shared/infrastructure/http/cached-http-client";
import { createFetchHttpClient } from "~/shared/infrastructure/http/fetch-http-client.server";

import { makeGetElNinoToday, toScreenBlock } from "./application/use-cases/get-el-nino-today";
import { makeGetEnfenAlertNotice } from "./application/use-cases/get-enfen-alert-notice";
import { makeGetEnfenStatus } from "./application/use-cases/get-enfen-status";
import { makeGetRainRiskScenarioNews } from "./application/use-cases/get-rain-risk-scenario-news";
import { makeGetRainRiskScenarios } from "./application/use-cases/get-rain-risk-scenarios";
import { makeGetStrongestElNinoEvents } from "./application/use-cases/get-strongest-el-nino-events";
import { makeGetLatestOceanAnomalies } from "./application/use-cases/get-latest-ocean-anomalies";
import { makeGetLatestOceanicNinoIndex } from "./application/use-cases/get-latest-oceanic-nino-index";
import { makeGetOceanKeyFigures } from "./application/use-cases/get-ocean-key-figures";
import { makeGetWeeklyOceanAnomalySeries } from "./application/use-cases/get-weekly-ocean-anomaly-series";
import { createNoaaOceanicNinoIndexRepository } from "./infrastructure/adapters/noaa-oceanic-nino-index-repository.server";
import { createRecordedEnfenCommuniqueRepository } from "./infrastructure/adapters/recorded-enfen-communique-repository.server";
import { createSigridRainRiskScenarioRepository } from "./infrastructure/adapters/sigrid-rain-risk-scenario-repository.server";
import enfenCommuniqueRecords from "./infrastructure/records/enfen-communiques.json";
import { createNoaaWeeklySeaSurfaceAnomalyRepository } from "./infrastructure/adapters/noaa-weekly-sea-surface-anomaly-repository.server";

const clock = createSystemClock();
const SOURCE_FILES_TIME_TO_LIVE_IN_MILLISECONDS = 6 * 60 * 60 * 1000;

const httpClient = createCachedHttpClient({
  httpClient: createFetchHttpClient(),
  timeToLiveInMilliseconds: SOURCE_FILES_TIME_TO_LIVE_IN_MILLISECONDS,
  now: Date.now,
});

const weeklyAnomalyRepository = createNoaaWeeklySeaSurfaceAnomalyRepository({ httpClient, clock });
const oceanicNinoIndexRepository = createNoaaOceanicNinoIndexRepository({ httpClient, clock });
const rainRiskScenarioRepository = createSigridRainRiskScenarioRepository({ httpClient, clock });
const enfenCommuniqueRepository = createRecordedEnfenCommuniqueRepository({
  records: enfenCommuniqueRecords,
});

const STRONGEST_PAST_EVENTS_TO_COMPARE = 4;
const STRONGEST_PAST_PEAKS_ON_THE_NATIONAL_DASHBOARD = 2;

const getEnfenStatus = makeGetEnfenStatus({ enfenCommuniqueRepository });
const getEnfenAlertNoticeAsOf = makeGetEnfenAlertNotice({ getEnfenStatus });

const getRainRiskScenariosAsOf = makeGetRainRiskScenarios({ rainRiskScenarioRepository });

const getElNinoTodayAsOf = makeGetElNinoToday({
  getLatestOceanAnomalies: makeGetLatestOceanAnomalies({ weeklyAnomalyRepository }),
  getWeeklyOceanAnomalySeries: makeGetWeeklyOceanAnomalySeries({ weeklyAnomalyRepository }),
  getStrongestElNinoEvents: makeGetStrongestElNinoEvents({ oceanicNinoIndexRepository }),
  getEnfenStatus,
  getRainRiskScenarios: getRainRiskScenariosAsOf,
  strongestPastEventCount: STRONGEST_PAST_EVENTS_TO_COMPARE,
});

export function getElNinoToday() {
  return getElNinoTodayAsOf({ today: clock.today() });
}

const getOceanKeyFiguresAsOf = makeGetOceanKeyFigures({
  getLatestOceanAnomalies: makeGetLatestOceanAnomalies({ weeklyAnomalyRepository }),
  getLatestOceanicNinoIndex: makeGetLatestOceanicNinoIndex({ oceanicNinoIndexRepository }),
  strongestPastEventCount: STRONGEST_PAST_PEAKS_ON_THE_NATIONAL_DASHBOARD,
});

export function getOceanKeyFigures() {
  return getOceanKeyFiguresAsOf({ today: clock.today() });
}

export function getRainRiskScenarios() {
  return toScreenBlock(getRainRiskScenariosAsOf({ today: clock.today() }));
}

const getRainRiskScenarioNewsAsOf = makeGetRainRiskScenarioNews({ rainRiskScenarioRepository });

export function getRainRiskScenarioNews() {
  return getRainRiskScenarioNewsAsOf({ today: clock.today() });
}

export function getDataDownloadedAt() {
  return httpClient.oldestFreshDownloadTime();
}

export function getEnfenAlertNotice() {
  return getEnfenAlertNoticeAsOf({ today: clock.today() });
}
