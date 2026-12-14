import { describe, expect, it } from "vitest";

import type { DailyWeatherForecastRepository } from "../../domain/ports/daily-weather-forecast-repository";
import { makeGetDepartmentForecast } from "./get-department-forecast";

const TODAY = { year: 2026, month: 12, day: 14 };

const PROVENANCE = {
  source: "Open-Meteo",
  observedAt: TODAY,
  retrievedAt: TODAY,
  kind: "model" as const,
};

function day(day: number, precipitationMillimeters: number | null) {
  return {
    date: { year: 2026, month: 12, day },
    precipitationMillimeters,
    precipitationProbabilityPercentage: 90,
    minimumTemperatureCelsius: 25,
    maximumTemperatureCelsius: 32,
  };
}

describe("getDepartmentForecast", () => {
  it("gives the next 7 days of each department capital with the total rain", async () => {
    const requests: unknown[] = [];
    const repository: DailyWeatherForecastRepository = {
      async fetchDailyForecast(request) {
        requests.push(request);
        return {
          departments: [{ departmentCode: "20", days: [day(14, 2.1), day(15, 34.3)] }],
          provenance: PROVENANCE,
        };
      },
    };

    const result = await makeGetDepartmentForecast({
      dailyWeatherForecastRepository: repository,
    })();

    expect(requests).toEqual([{ days: 7 }]);
    expect(result).toEqual({
      status: "available",
      data: {
        departments: [
          {
            departmentCode: "20",
            departmentName: "Piura",
            capitalName: "Piura",
            days: [day(14, 2.1), day(15, 34.3)],
            totalPrecipitationMillimeters: expect.closeTo(36.4, 6),
          },
        ],
        provenance: PROVENANCE,
      },
    });
  });

  it("gives no total when a day has no rain value, and is unavailable on errors", async () => {
    const withGap: DailyWeatherForecastRepository = {
      fetchDailyForecast: async () => ({
        departments: [{ departmentCode: "20", days: [day(14, 2.1), day(15, null)] }],
        provenance: PROVENANCE,
      }),
    };
    const failing: DailyWeatherForecastRepository = {
      fetchDailyForecast: async () => {
        throw new Error("down");
      },
    };

    const result = await makeGetDepartmentForecast({ dailyWeatherForecastRepository: withGap })();

    if (result.status !== "available") throw new Error("expected forecast");
    expect(result.data.departments[0].totalPrecipitationMillimeters).toBeNull();
    expect(await makeGetDepartmentForecast({ dailyWeatherForecastRepository: failing })()).toEqual({
      status: "unavailable",
    });
  });
});
