import { addDaysToDate, type CalendarDate } from "~/shared/domain/value-objects/calendar-date";
import {
  createDataProvenance,
  type DataProvenance,
} from "~/shared/domain/value-objects/data-provenance";

import type {
  DailyRainfallRepository,
  DepartmentDailyRainfall,
} from "../../domain/ports/daily-rainfall-repository";
import {
  calculateMultipleOfNormal,
  type DailyRainfall,
  findLastDayWithRainfall,
  sumNormalRainfallBetween,
  sumRainfallBetween,
} from "../../domain/services/rainfall-totals";
import type { RainfallNormalRepository } from "../../domain/ports/rainfall-normal-repository";
import { DEPARTMENT_CAPITALS } from "../../domain/value-objects/department-capital";
import type { ScreenBlock } from "../screen-block";

const RAINFALL_WINDOW_IN_DAYS = 30;
const RECENT_LOOKBACK_IN_DAYS = 45;

export type DepartmentRainfallSummary = Readonly<{
  departmentCode: string;
  departmentName: string;
  capitalName: string;
  rainfallMillimeters: number | null;
  normalRainfallMillimeters: number | null;
  multipleOfNormal: number | null;
  days: readonly DailyRainfall[];
}>;

export type DepartmentRainfall = Readonly<{
  window: Readonly<{ from: CalendarDate; until: CalendarDate }>;
  normalPeriod: Readonly<{ firstYear: number; lastYear: number }>;
  normalProvenance: DataProvenance;
  departments: readonly DepartmentRainfallSummary[];
  provenance: DataProvenance;
}>;

export type DepartmentRainfallBlock = ScreenBlock<DepartmentRainfall>;

type Dependencies = {
  dailyRainfallRepository: DailyRainfallRepository;
  rainfallNormalRepository: RainfallNormalRepository;
};

export function makeGetDepartmentRainfall({
  dailyRainfallRepository,
  rainfallNormalRepository,
}: Dependencies) {
  return async function getDepartmentRainfall({
    today,
  }: {
    today: CalendarDate;
  }): Promise<DepartmentRainfallBlock> {
    try {
      const recent = await dailyRainfallRepository.fetchDailyRainfall({
        from: addDaysToDate(today, -RECENT_LOOKBACK_IN_DAYS),
        until: addDaysToDate(today, -1),
      });
      const windowEnd = earliestLastDay(recent.departments);
      if (!windowEnd) {
        return { status: "unavailable" };
      }
      const window = {
        from: addDaysToDate(windowEnd, 1 - RAINFALL_WINDOW_IN_DAYS),
        until: windowEnd,
      };
      const normals = await rainfallNormalRepository.fetchRainfallNormals();

      return {
        status: "available",
        data: {
          window,
          normalPeriod: normals.period,
          normalProvenance: normals.provenance,
          departments: DEPARTMENT_CAPITALS.flatMap((capital) => {
            const recentDays = recent.departments.find(
              (department) => department.departmentCode === capital.departmentCode,
            );
            if (!recentDays) {
              return [];
            }
            const rainfallMillimeters = sumRainfallBetween(
              recentDays.days,
              window.from,
              window.until,
            );
            const recordedNormals = normals.departments.find(
              (department) => department.departmentCode === capital.departmentCode,
            );
            const normalRainfallMillimeters = recordedNormals
              ? sumNormalRainfallBetween(recordedNormals.dailyNormals, window.from, window.until)
              : null;
            return [
              {
                departmentCode: capital.departmentCode,
                departmentName: capital.departmentName,
                capitalName: capital.capitalName,
                rainfallMillimeters,
                normalRainfallMillimeters,
                multipleOfNormal:
                  rainfallMillimeters === null || normalRainfallMillimeters === null
                    ? null
                    : calculateMultipleOfNormal(rainfallMillimeters, normalRainfallMillimeters),
                days: recentDays.days.filter(
                  (day) => !isBefore(day.date, window.from) && !isBefore(window.until, day.date),
                ),
              },
            ];
          }),
          provenance: createDataProvenance({ ...recent.provenance, observedAt: windowEnd }),
        },
      };
    } catch {
      return { status: "unavailable" };
    }
  };
}

function earliestLastDay(departments: readonly DepartmentDailyRainfall[]): CalendarDate | null {
  const lastDays = departments.map((department) => findLastDayWithRainfall(department.days));
  if (lastDays.length === 0 || lastDays.some((day) => day === null)) {
    return null;
  }
  return lastDays.reduce<CalendarDate | null>(
    (earliest, day) => (earliest === null || (day && isBefore(day, earliest)) ? day : earliest),
    null,
  );
}

function isBefore(date: CalendarDate, other: CalendarDate): boolean {
  return (
    date.year * 10_000 + date.month * 100 + date.day <
    other.year * 10_000 + other.month * 100 + other.day
  );
}
