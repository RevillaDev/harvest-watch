import { describe, expect, it } from "vitest";

import { addDaysToDate, type CalendarDate } from "~/shared/domain/value-objects/calendar-date";

import type {
  DailyTemperature,
  DailyTemperatureRepository,
  PublishedDailyTemperatures,
} from "../../domain/ports/daily-temperature-repository";
import { DEPARTMENT_CAPITALS } from "../../domain/value-objects/department-capital";
import { makeGetDepartmentTemperatures } from "./get-department-temperatures";

const TODAY = { year: 2026, month: 12, day: 14 };
const LAST_ERA5_DAY = { year: 2026, month: 12, day: 7 };

function daysUntil(lastDayWithData: CalendarDate, from: CalendarDate, until: CalendarDate) {
  const days: DailyTemperature[] = [];
  for (let date = from; ; date = addDaysToDate(date, 1)) {
    const hasData =
      date.year * 10_000 + date.month * 100 + date.day <=
      lastDayWithData.year * 10_000 + lastDayWithData.month * 100 + lastDayWithData.day;
    days.push({
      date,
      minimumTemperatureCelsius: hasData ? 24 + (date.day % 3) : null,
      maximumTemperatureCelsius: hasData ? 30 + (date.day % 4) : null,
    });
    if (date.year === until.year && date.month === until.month && date.day === until.day) {
      return days;
    }
  }
}

function repositoryAnswering(
  answer: (period: { from: CalendarDate; until: CalendarDate }) => PublishedDailyTemperatures,
): DailyTemperatureRepository & { periods: { from: CalendarDate; until: CalendarDate }[] } {
  const periods: { from: CalendarDate; until: CalendarDate }[] = [];
  return {
    periods,
    async fetchDailyTemperatures(period) {
      periods.push(period);
      return answer(period);
    },
  };
}

const PROVENANCE = {
  source: "Open-Meteo, ERA5",
  observedAt: LAST_ERA5_DAY,
  retrievedAt: TODAY,
  kind: "model" as const,
};

describe("getDepartmentTemperatures", () => {
  it("keeps the last 30 days with ERA5 data of every capital", async () => {
    const repository = repositoryAnswering(({ from, until }) => ({
      departments: DEPARTMENT_CAPITALS.map((capital) => ({
        departmentCode: capital.departmentCode,
        days: daysUntil(LAST_ERA5_DAY, from, until),
      })),
      provenance: PROVENANCE,
    }));

    const result = await makeGetDepartmentTemperatures({ dailyTemperatureRepository: repository })({
      today: TODAY,
    });

    expect(repository.periods).toEqual([
      { from: { year: 2026, month: 10, day: 30 }, until: { year: 2026, month: 12, day: 13 } },
    ]);
    if (result.status !== "available") throw new Error("expected temperatures");
    expect(result.data.window).toEqual({
      from: { year: 2026, month: 11, day: 8 },
      until: LAST_ERA5_DAY,
    });
    expect(result.data.departments).toHaveLength(25);
    const piura = result.data.departments.find((department) => department.departmentCode === "20");
    expect(piura?.capitalName).toBe("Piura");
    expect(piura?.days).toHaveLength(30);
    expect(piura?.days.at(-1)).toEqual({
      date: LAST_ERA5_DAY,
      minimumTemperatureCelsius: 25,
      maximumTemperatureCelsius: 33,
    });
    expect(result.data.provenance).toEqual(PROVENANCE);
  });

  it("is unavailable when ERA5 cannot be read or has no temperature at all", async () => {
    const failing = await makeGetDepartmentTemperatures({
      dailyTemperatureRepository: repositoryAnswering(() => {
        throw new Error("down");
      }),
    })({ today: TODAY });
    const empty = await makeGetDepartmentTemperatures({
      dailyTemperatureRepository: repositoryAnswering(({ from, until }) => ({
        departments: [
          { departmentCode: "20", days: daysUntil({ year: 2000, month: 1, day: 1 }, from, until) },
        ],
        provenance: PROVENANCE,
      })),
    })({ today: TODAY });

    expect(failing).toEqual({ status: "unavailable" });
    expect(empty).toEqual({ status: "unavailable" });
  });
});
