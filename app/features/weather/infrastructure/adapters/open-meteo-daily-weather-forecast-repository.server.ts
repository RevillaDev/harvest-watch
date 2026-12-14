import type { Clock } from "~/shared/domain/ports/clock";
import { parseCalendarDate } from "~/shared/domain/value-objects/calendar-date";
import { createDataProvenance } from "~/shared/domain/value-objects/data-provenance";
import { InvalidSourcePayloadError } from "~/shared/infrastructure/errors/invalid-source-payload-error";
import type { HttpClient } from "~/shared/infrastructure/http/http-client";

import type { DailyWeatherForecastRepository } from "../../domain/ports/daily-weather-forecast-repository";
import { DEPARTMENT_CAPITALS } from "../../domain/value-objects/department-capital";
import { openMeteoForecastResponseSchema } from "../schemas/open-meteo-daily-response.schema";
import {
  assertOneLocationPerCapital,
  capitalCoordinateParameters,
  LIMA_TIME_ZONE,
  parseOpenMeteoJson,
} from "./open-meteo-request";

const OPEN_METEO_FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const FORECAST_SOURCE = "Open-Meteo";
const FORECAST_VARIABLES = [
  "precipitation_sum",
  "precipitation_probability_max",
  "temperature_2m_max",
  "temperature_2m_min",
] as const;

type Dependencies = {
  httpClient: HttpClient;
  clock: Clock;
};

export function createOpenMeteoDailyWeatherForecastRepository({
  httpClient,
  clock,
}: Dependencies): DailyWeatherForecastRepository {
  return {
    async fetchDailyForecast({ days }) {
      const parameters = new URLSearchParams({
        ...capitalCoordinateParameters(),
        daily: FORECAST_VARIABLES.join(","),
        timezone: LIMA_TIME_ZONE,
        forecast_days: String(days),
      });
      const text = await httpClient.getText(`${OPEN_METEO_FORECAST_URL}?${parameters}`);
      const parsed = openMeteoForecastResponseSchema.safeParse(
        parseOpenMeteoJson(FORECAST_SOURCE, text),
      );
      if (!parsed.success) {
        throw new InvalidSourcePayloadError(FORECAST_SOURCE, parsed.error.message);
      }
      assertOneLocationPerCapital(FORECAST_SOURCE, parsed.data.length);

      const today = clock.today();
      return {
        departments: parsed.data.map(({ daily }, index) => ({
          departmentCode: DEPARTMENT_CAPITALS[index].departmentCode,
          days: daily.time.map((date, dayIndex) => ({
            date: parseCalendarDate(date),
            precipitationMillimeters: daily.precipitation_sum[dayIndex] ?? null,
            precipitationProbabilityPercentage:
              daily.precipitation_probability_max[dayIndex] ?? null,
            minimumTemperatureCelsius: daily.temperature_2m_min[dayIndex] ?? null,
            maximumTemperatureCelsius: daily.temperature_2m_max[dayIndex] ?? null,
          })),
        })),
        provenance: createDataProvenance({
          source: FORECAST_SOURCE,
          observedAt: today,
          retrievedAt: today,
          kind: "model",
        }),
      };
    },
  };
}
