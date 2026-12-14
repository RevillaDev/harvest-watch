import {
  addDaysToDate,
  type CalendarDate,
  moveDateToYear,
} from "~/shared/domain/value-objects/calendar-date";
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
  findLastDayWithRainfall,
  sumRainfallBetween,
} from "../../domain/services/rainfall-totals";
import { DEPARTMENT_CAPITALS } from "../../domain/value-objects/department-capital";
import type { ScreenBlock } from "../screen-block";

const RAINFALL_WINDOW_IN_DAYS = 30;
const RECENT_LOOKBACK_IN_DAYS = 45;
const NORMAL_PERIOD = { firstYear: 1991, lastYear: 2020 } as const;
const MOST_NORMAL_YEARS_REQUESTED_AT_ONCE = 5;

export type DepartmentRainfallSummary = Readonly<{
  departmentCode: string;
  departmentName: string;
  capitalName: string;
  rainfallMillimeters: number | null;
  normalRainfallMillimeters: number | null;
  multipleOfNormal: number | null;
}>;

export type DepartmentRainfall = Readonly<{
  window: Readonly<{ from: CalendarDate; until: CalendarDate }>;
  normalPeriod: Readonly<{ firstYear: number; lastYear: number }>;
  departments: readonly DepartmentRainfallSummary[];
  provenance: DataProvenance;
}>;

export type DepartmentRainfallBlock = ScreenBlock<DepartmentRainfall>;

type Dependencies = {
  dailyRainfallRepository: DailyRainfallRepository;
};

export function makeGetDepartmentRainfall({ dailyRainfallRepository }: Dependencies) {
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
      const normalYears = await fetchInBatches(yearsOfNormalPeriod(), (year) => {
        const until = moveDateToYear(windowEnd, year);
        return dailyRainfallRepository.fetchDailyRainfall({
          from: addDaysToDate(until, 1 - RAINFALL_WINDOW_IN_DAYS),
          until,
        });
      });

      return {
        status: "available",
        data: {
          window,
          normalPeriod: NORMAL_PERIOD,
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
            const normalRainfallMillimeters = averageOfYearlyTotals(
              normalYears.map(({ departments }) =>
                departments.find(
                  (department) => department.departmentCode === capital.departmentCode,
                ),
              ),
            );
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

async function fetchInBatches<Item, Result>(
  items: readonly Item[],
  fetchItem: (item: Item) => Promise<Result>,
): Promise<Result[]> {
  const results: Result[] = [];
  for (let start = 0; start < items.length; start += MOST_NORMAL_YEARS_REQUESTED_AT_ONCE) {
    const batch = items.slice(start, start + MOST_NORMAL_YEARS_REQUESTED_AT_ONCE);
    results.push(...(await Promise.all(batch.map(fetchItem))));
  }
  return results;
}

function yearsOfNormalPeriod(): number[] {
  return Array.from(
    { length: NORMAL_PERIOD.lastYear - NORMAL_PERIOD.firstYear + 1 },
    (_, index) => NORMAL_PERIOD.firstYear + index,
  );
}

function averageOfYearlyTotals(
  yearlyRainfall: readonly (DepartmentDailyRainfall | undefined)[],
): number | null {
  const totals = yearlyRainfall.map((department) => {
    const firstDay = department?.days[0]?.date;
    const lastDay = department?.days.at(-1)?.date;
    return department && firstDay && lastDay
      ? sumRainfallBetween(department.days, firstDay, lastDay)
      : null;
  });
  if (totals.some((total) => total === null)) {
    return null;
  }
  const knownTotals = totals.filter((total) => total !== null);
  return knownTotals.reduce((sum, total) => sum + total, 0) / knownTotals.length;
}
