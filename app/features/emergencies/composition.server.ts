import { createSystemClock } from "~/shared/infrastructure/clock/system-clock.server";
import { createCachedHttpClient } from "~/shared/infrastructure/http/cached-http-client";
import { createFetchHttpClient } from "~/shared/infrastructure/http/fetch-http-client.server";

import { makeGetAffectedZones } from "./application/use-cases/get-affected-zones";
import { createIndeciEmergencyRecordRepository } from "./infrastructure/adapters/indeci-emergency-record-repository.server";

const INDECI_LATEST_OPEN_DATA_FILE_URL =
  "https://www.datosabiertos.gob.pe/sites/default/files/BD_2026_Semestre_I.csv";
const INDECI_FILE_TIME_TO_LIVE_IN_MILLISECONDS = 24 * 60 * 60 * 1000;
const INDECI_FILE_DOWNLOAD_TIMEOUT_IN_MILLISECONDS = 60_000;
const MAIN_HAZARD_COUNT = 5;
const MOST_DAMAGED_DEPARTMENT_COUNT = 12;
const MOST_DAMAGED_DISTRICT_COUNT = 15;

const httpClient = createCachedHttpClient({
  httpClient: createFetchHttpClient({
    timeoutInMilliseconds: INDECI_FILE_DOWNLOAD_TIMEOUT_IN_MILLISECONDS,
  }),
  timeToLiveInMilliseconds: INDECI_FILE_TIME_TO_LIVE_IN_MILLISECONDS,
  now: Date.now,
});

export const getAffectedZones = makeGetAffectedZones({
  emergencyRecordRepository: createIndeciEmergencyRecordRepository({
    httpClient,
    clock: createSystemClock(),
    fileUrl: INDECI_LATEST_OPEN_DATA_FILE_URL,
  }),
  mainHazardCount: MAIN_HAZARD_COUNT,
  mostDamagedDepartmentCount: MOST_DAMAGED_DEPARTMENT_COUNT,
  mostDamagedDistrictCount: MOST_DAMAGED_DISTRICT_COUNT,
});
