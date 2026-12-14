import { createSystemClock } from "~/shared/infrastructure/clock/system-clock.server";
import { createCachedHttpClient } from "~/shared/infrastructure/http/cached-http-client";
import { createFetchHttpClient } from "~/shared/infrastructure/http/fetch-http-client.server";

import { makeGetAffectedZones } from "./application/use-cases/get-affected-zones";
import { makeGetAffectedZonesCsv } from "./application/use-cases/get-affected-zones-csv";
import { makeGetCurrentSeasonEmergencies } from "./application/use-cases/get-current-season-emergencies";
import { makeGetDepartmentEmergencies } from "./application/use-cases/get-department-emergencies";
import { makeGetRegionEmergencies } from "./application/use-cases/get-region-emergencies";
import { makeGetRiverAlerts } from "./application/use-cases/get-river-alerts";
import type { EmergencyDatasets } from "./application/select-emergencies";
import { createIndeciEmergencyRecordRepository } from "./infrastructure/adapters/indeci-emergency-record-repository.server";
import { createRecordedCoenSeasonReportRepository } from "./infrastructure/adapters/recorded-coen-season-report-repository.server";
import { createRecordedRiverAlertRepository } from "./infrastructure/adapters/recorded-river-alert-repository.server";
import coenSeasonReportsRecord from "./infrastructure/records/coen-season-reports.json";
import riverAlertsRecord from "./infrastructure/records/river-alerts.json";

const INDECI_OPEN_DATA_FILES = "https://www.datosabiertos.gob.pe/sites/default/files";
const INDECI_FILE_TIME_TO_LIVE_IN_MILLISECONDS = 24 * 60 * 60 * 1000;
const INDECI_FILE_DOWNLOAD_TIMEOUT_IN_MILLISECONDS = 60_000;
const MAIN_HAZARD_COUNT = 5;
const MOST_DAMAGED_DEPARTMENT_COUNT = 12;
const MOST_DAMAGED_DISTRICT_COUNT = 15;
const MOST_AFFECTED_DISTRICTS_IN_REGION_PROFILE = 8;

const httpClient = createCachedHttpClient({
  httpClient: createFetchHttpClient({
    timeoutInMilliseconds: INDECI_FILE_DOWNLOAD_TIMEOUT_IN_MILLISECONDS,
  }),
  timeToLiveInMilliseconds: INDECI_FILE_TIME_TO_LIVE_IN_MILLISECONDS,
  now: Date.now,
});

const clock = createSystemClock();

const datasets: EmergencyDatasets = [
  {
    code: "2026-i",
    label: "Ene–jun 2026",
    emergencyRecordRepository: createIndeciEmergencyRecordRepository({
      httpClient,
      clock,
      fileUrl: `${INDECI_OPEN_DATA_FILES}/BD_2026_Semestre_I.csv`,
      fileLayout: "semester",
    }),
  },
  {
    code: "2003-2025",
    label: "2003–2025",
    emergencyRecordRepository: createIndeciEmergencyRecordRepository({
      httpClient,
      clock,
      fileUrl: `${INDECI_OPEN_DATA_FILES}/BD_2003-2025_EMERGENCIAS.csv`,
      fileLayout: "history",
    }),
  },
];

type AffectedZonesSearch = {
  periodCode: string | null;
  hazardCode: string | null;
  regionCode: string | null;
};

export const getAffectedZones = makeGetAffectedZones({
  datasets,
  mainHazardCount: MAIN_HAZARD_COUNT,
  mostDamagedDepartmentCount: MOST_DAMAGED_DEPARTMENT_COUNT,
  mostDamagedDistrictCount: MOST_DAMAGED_DISTRICT_COUNT,
});

const getAffectedZonesCsvAsOf = makeGetAffectedZonesCsv({ datasets });

export const getCurrentSeasonEmergencies = makeGetCurrentSeasonEmergencies({
  coenSeasonReportRepository: createRecordedCoenSeasonReportRepository({
    record: coenSeasonReportsRecord,
  }),
});

export const getRiverAlerts = makeGetRiverAlerts({
  riverAlertRepository: createRecordedRiverAlertRepository({ record: riverAlertsRecord }),
});

export const getDepartmentEmergencies = makeGetDepartmentEmergencies({ datasets });

export const getRegionEmergencies = makeGetRegionEmergencies({
  datasets,
  mostAffectedDistrictCount: MOST_AFFECTED_DISTRICTS_IN_REGION_PROFILE,
});

export function getDataDownloadedAt() {
  return httpClient.oldestFreshDownloadTime();
}

export function getAffectedZonesCsv(selection: AffectedZonesSearch) {
  return getAffectedZonesCsvAsOf({ ...selection, today: clock.today() });
}
