import { addDaysToDate, type CalendarDate } from "~/shared/domain/value-objects/calendar-date";
import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

import type {
  DailyTemperature,
  DailyTemperatureRepository,
} from "../../domain/ports/daily-temperature-repository";
import { DEPARTMENT_CAPITALS } from "../../domain/value-objects/department-capital";
import type { ScreenBlock } from "../screen-block";

const TEMPERATURE_WINDOW_IN_DAYS = 30;
const RECENT_LOOKBACK_IN_DAYS = 45;

export type DepartmentTemperatureSummary = Readonly<{
  departmentCode: string;
  capitalName: string;
  days: readonly DailyTemperature[];
}>;

export type DepartmentTemperatures = Readonly<{
  window: Readonly<{ from: CalendarDate; until: CalendarDate }>;
  departments: readonly DepartmentTemperatureSummary[];
  provenance: DataProvenance;
}>;

export type DepartmentTemperaturesBlock = ScreenBlock<DepartmentTemperatures>;

type Dependencies = {
  dailyTemperatureRepository: DailyTemperatureRepository;
};

export function makeGetDepartmentTemperatures({ dailyTemperatureRepository }: Dependencies) {
  return async function getDepartmentTemperatures({
    today,
  }: {
    today: CalendarDate;
  }): Promise<DepartmentTemperaturesBlock> {
    try {
      const recent = await dailyTemperatureRepository.fetchDailyTemperatures({
        from: addDaysToDate(today, -RECENT_LOOKBACK_IN_DAYS),
        until: addDaysToDate(today, -1),
      });
      const windowEnd = findLastDayWithTemperatures(
        recent.departments.flatMap((department) => department.days),
      );
      if (!windowEnd) {
        return { status: "unavailable" };
      }
      const window = {
        from: addDaysToDate(windowEnd, 1 - TEMPERATURE_WINDOW_IN_DAYS),
        until: windowEnd,
      };
      return {
        status: "available",
        data: {
          window,
          departments: DEPARTMENT_CAPITALS.flatMap((capital) => {
            const recentDays = recent.departments.find(
              (department) => department.departmentCode === capital.departmentCode,
            );
            return recentDays
              ? [
                  {
                    departmentCode: capital.departmentCode,
                    capitalName: capital.capitalName,
                    days: recentDays.days.filter(
                      (day) =>
                        dayNumber(day.date) >= dayNumber(window.from) &&
                        dayNumber(day.date) <= dayNumber(window.until),
                    ),
                  },
                ]
              : [];
          }),
          provenance: recent.provenance,
        },
      };
    } catch {
      return { status: "unavailable" };
    }
  };
}

function findLastDayWithTemperatures(days: readonly DailyTemperature[]): CalendarDate | null {
  return days.reduce<CalendarDate | null>(
    (latest, day) =>
      day.minimumTemperatureCelsius !== null &&
      day.maximumTemperatureCelsius !== null &&
      (latest === null || dayNumber(day.date) > dayNumber(latest))
        ? day.date
        : latest,
    null,
  );
}

function dayNumber({ year, month, day }: CalendarDate): number {
  return year * 10_000 + month * 100 + day;
}
