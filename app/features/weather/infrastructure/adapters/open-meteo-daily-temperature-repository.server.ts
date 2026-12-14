import type { Clock } from "~/shared/domain/ports/clock";
import { formatIsoDate, parseCalendarDate } from "~/shared/domain/value-objects/calendar-date";
import { createDataProvenance } from "~/shared/domain/value-objects/data-provenance";
import { InvalidSourcePayloadError } from "~/shared/infrastructure/errors/invalid-source-payload-error";
import type { HttpClient } from "~/shared/infrastructure/http/http-client";

import type {
  DailyTemperature,
  DailyTemperatureRepository,
} from "../../domain/ports/daily-temperature-repository";
import { DEPARTMENT_CAPITALS } from "../../domain/value-objects/department-capital";
import { openMeteoTemperatureResponseSchema } from "../schemas/open-meteo-daily-response.schema";
import {
  assertOneLocationPerCapital,
  capitalCoordinateParameters,
  LIMA_TIME_ZONE,
  parseOpenMeteoJson,
} from "./open-meteo-request";

const OPEN_METEO_ARCHIVE_URL = "https://archive-api.open-meteo.com/v1/archive";
const ERA5_SOURCE = "Open-Meteo, ERA5";

type Dependencies = {
  httpClient: HttpClient;
  clock: Clock;
};

export function createOpenMeteoDailyTemperatureRepository({
  httpClient,
  clock,
}: Dependencies): DailyTemperatureRepository {
  return {
    async fetchDailyTemperatures({ from, until }) {
      const parameters = new URLSearchParams({
        ...capitalCoordinateParameters(),
        start_date: formatIsoDate(from),
        end_date: formatIsoDate(until),
        daily: "temperature_2m_max,temperature_2m_min",
        timezone: LIMA_TIME_ZONE,
        models: "era5",
      });
      const text = await httpClient.getText(`${OPEN_METEO_ARCHIVE_URL}?${parameters}`);
      const parsed = openMeteoTemperatureResponseSchema.safeParse(
        parseOpenMeteoJson(ERA5_SOURCE, text),
      );
      if (!parsed.success) {
        throw new InvalidSourcePayloadError(ERA5_SOURCE, parsed.error.message);
      }
      assertOneLocationPerCapital(ERA5_SOURCE, parsed.data.length);

      const departments = parsed.data.map((location, index) => ({
        departmentCode: DEPARTMENT_CAPITALS[index].departmentCode,
        days: location.daily.time.map((date, dayIndex): DailyTemperature => ({
          date: parseCalendarDate(date),
          minimumTemperatureCelsius: location.daily.temperature_2m_min[dayIndex] ?? null,
          maximumTemperatureCelsius: location.daily.temperature_2m_max[dayIndex] ?? null,
        })),
      }));
      const observedAt = departments
        .flatMap((department) => department.days.filter(hasBothTemperatures))
        .map((day) => day.date)
        .reduce(
          (latest, date) => (formatIsoDate(date) > formatIsoDate(latest) ? date : latest),
          from,
        );

      return {
        departments,
        provenance: createDataProvenance({
          source: ERA5_SOURCE,
          observedAt,
          retrievedAt: clock.today(),
          kind: "model",
        }),
      };
    },
  };
}

function hasBothTemperatures(day: DailyTemperature): boolean {
  return day.minimumTemperatureCelsius !== null && day.maximumTemperatureCelsius !== null;
}
