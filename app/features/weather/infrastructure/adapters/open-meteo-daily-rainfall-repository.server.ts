import type { Clock } from "~/shared/domain/ports/clock";
import { formatIsoDate, parseCalendarDate } from "~/shared/domain/value-objects/calendar-date";
import { createDataProvenance } from "~/shared/domain/value-objects/data-provenance";
import { InvalidSourcePayloadError } from "~/shared/infrastructure/errors/invalid-source-payload-error";
import type { HttpClient } from "~/shared/infrastructure/http/http-client";

import type { DailyRainfallRepository } from "../../domain/ports/daily-rainfall-repository";
import { findLastDayWithRainfall } from "../../domain/services/rainfall-totals";
import { DEPARTMENT_CAPITALS } from "../../domain/value-objects/department-capital";
import { openMeteoRainfallResponseSchema } from "../schemas/open-meteo-daily-response.schema";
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

export function createOpenMeteoDailyRainfallRepository({
  httpClient,
  clock,
}: Dependencies): DailyRainfallRepository {
  return {
    async fetchDailyRainfall({ from, until }) {
      const parameters = new URLSearchParams({
        ...capitalCoordinateParameters(),
        start_date: formatIsoDate(from),
        end_date: formatIsoDate(until),
        daily: "precipitation_sum",
        timezone: LIMA_TIME_ZONE,
        models: "era5",
      });
      const text = await httpClient.getText(`${OPEN_METEO_ARCHIVE_URL}?${parameters}`);
      const parsed = openMeteoRainfallResponseSchema.safeParse(
        parseOpenMeteoJson(ERA5_SOURCE, text),
      );
      if (!parsed.success) {
        throw new InvalidSourcePayloadError(ERA5_SOURCE, parsed.error.message);
      }
      assertOneLocationPerCapital(ERA5_SOURCE, parsed.data.length);

      const departments = parsed.data.map((location, index) => ({
        departmentCode: DEPARTMENT_CAPITALS[index].departmentCode,
        days: location.daily.time.map((date, dayIndex) => ({
          date: parseCalendarDate(date),
          precipitationMillimeters: location.daily.precipitation_sum[dayIndex] ?? null,
        })),
      }));
      const lastDays = departments.flatMap((department) => {
        const lastDay = findLastDayWithRainfall(department.days);
        return lastDay ? [lastDay] : [];
      });
      const observedAt = lastDays.reduce(
        (latest, day) => (formatIsoDate(day) > formatIsoDate(latest) ? day : latest),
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
