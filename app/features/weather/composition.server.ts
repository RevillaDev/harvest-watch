import { createSystemClock } from "~/shared/infrastructure/clock/system-clock.server";
import { createCachedHttpClient } from "~/shared/infrastructure/http/cached-http-client";
import { createFetchHttpClient } from "~/shared/infrastructure/http/fetch-http-client.server";

import { makeGetDepartmentForecast } from "./application/use-cases/get-department-forecast";
import { makeGetDepartmentRainfall } from "./application/use-cases/get-department-rainfall";
import { makeGetDepartmentTemperatures } from "./application/use-cases/get-department-temperatures";
import { createOpenMeteoDailyRainfallRepository } from "./infrastructure/adapters/open-meteo-daily-rainfall-repository.server";
import { createOpenMeteoDailyTemperatureRepository } from "./infrastructure/adapters/open-meteo-daily-temperature-repository.server";
import { createOpenMeteoDailyWeatherForecastRepository } from "./infrastructure/adapters/open-meteo-daily-weather-forecast-repository.server";
import { createRecordedRainfallNormalRepository } from "./infrastructure/adapters/recorded-rainfall-normal-repository.server";
import rainfallAverageRecord from "./infrastructure/records/rainfall-average-2020-2025.json";

const clock = createSystemClock();
const OPEN_METEO_CLIENT_NAME = "HarvestWatch/1.0";
const REANALYSIS_TIME_TO_LIVE_IN_MILLISECONDS = 24 * 60 * 60 * 1000;
const FORECAST_TIME_TO_LIVE_IN_MILLISECONDS = 3 * 60 * 60 * 1000;

const reanalysisHttpClient = createCachedHttpClient({
  httpClient: createFetchHttpClient({ clientName: OPEN_METEO_CLIENT_NAME }),
  timeToLiveInMilliseconds: REANALYSIS_TIME_TO_LIVE_IN_MILLISECONDS,
  now: Date.now,
});

const forecastHttpClient = createCachedHttpClient({
  httpClient: createFetchHttpClient({ clientName: OPEN_METEO_CLIENT_NAME }),
  timeToLiveInMilliseconds: FORECAST_TIME_TO_LIVE_IN_MILLISECONDS,
  now: Date.now,
});

const getDepartmentRainfallAsOf = makeGetDepartmentRainfall({
  dailyRainfallRepository: createOpenMeteoDailyRainfallRepository({
    httpClient: reanalysisHttpClient,
    clock,
  }),
  rainfallNormalRepository: createRecordedRainfallNormalRepository({
    record: rainfallAverageRecord,
  }),
});

const getDepartmentTemperaturesAsOf = makeGetDepartmentTemperatures({
  dailyTemperatureRepository: createOpenMeteoDailyTemperatureRepository({
    httpClient: reanalysisHttpClient,
    clock,
  }),
});

const getDepartmentForecastNow = makeGetDepartmentForecast({
  dailyWeatherForecastRepository: createOpenMeteoDailyWeatherForecastRepository({
    httpClient: forecastHttpClient,
    clock,
  }),
});

export function getDepartmentRainfall() {
  return getDepartmentRainfallAsOf({ today: clock.today() });
}

export function getDepartmentTemperatures() {
  return getDepartmentTemperaturesAsOf({ today: clock.today() });
}

export function getDepartmentForecast() {
  return getDepartmentForecastNow();
}

export function getRainfallDataDownloadedAt() {
  return reanalysisHttpClient.oldestFreshDownloadTime();
}

export function getForecastDataDownloadedAt() {
  return forecastHttpClient.oldestFreshDownloadTime();
}
