import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

import type {
  DailyWeatherForecast,
  DailyWeatherForecastRepository,
} from "../../domain/ports/daily-weather-forecast-repository";
import { DEPARTMENT_CAPITALS } from "../../domain/value-objects/department-capital";
import type { ScreenBlock } from "../screen-block";

const FORECAST_DAYS = 7;

export type DepartmentForecastSummary = Readonly<{
  departmentCode: string;
  departmentName: string;
  capitalName: string;
  days: readonly DailyWeatherForecast[];
  totalPrecipitationMillimeters: number | null;
}>;

export type DepartmentForecast = Readonly<{
  departments: readonly DepartmentForecastSummary[];
  provenance: DataProvenance;
}>;

export type DepartmentForecastBlock = ScreenBlock<DepartmentForecast>;

type Dependencies = {
  dailyWeatherForecastRepository: DailyWeatherForecastRepository;
};

export function makeGetDepartmentForecast({ dailyWeatherForecastRepository }: Dependencies) {
  return async function getDepartmentForecast(): Promise<DepartmentForecastBlock> {
    try {
      const { departments, provenance } = await dailyWeatherForecastRepository.fetchDailyForecast({
        days: FORECAST_DAYS,
      });
      return {
        status: "available",
        data: {
          departments: departments.flatMap(({ departmentCode, days }) => {
            const capital = DEPARTMENT_CAPITALS.find(
              (candidate) => candidate.departmentCode === departmentCode,
            );
            return capital
              ? [
                  {
                    departmentCode,
                    departmentName: capital.departmentName,
                    capitalName: capital.capitalName,
                    days,
                    totalPrecipitationMillimeters: sumPrecipitation(days),
                  },
                ]
              : [];
          }),
          provenance,
        },
      };
    } catch {
      return { status: "unavailable" };
    }
  };
}

function sumPrecipitation(days: readonly DailyWeatherForecast[]): number | null {
  let total = 0;
  for (const day of days) {
    if (day.precipitationMillimeters === null) {
      return null;
    }
    total += day.precipitationMillimeters;
  }
  return total;
}
