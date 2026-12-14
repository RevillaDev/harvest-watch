import { describe, expect, it } from "vitest";

import {
  addDaysToDate,
  type CalendarDate,
  countDaysBetween,
} from "~/shared/domain/value-objects/calendar-date";

import type { DailyRainfallRepository } from "../../domain/ports/daily-rainfall-repository";
import { makeGetDepartmentRainfall } from "./get-department-rainfall";

const TODAY = { year: 2026, month: 12, day: 14 };
const LAST_DAY_WITH_DATA = { year: 2026, month: 12, day: 7 };

function provenanceUntil(until: CalendarDate) {
  return {
    source: "Open-Meteo, ERA5",
    observedAt: until,
    retrievedAt: TODAY,
    kind: "model" as const,
  };
}

function dailyRainfall(
  from: CalendarDate,
  until: CalendarDate,
  millimetersOn: (date: CalendarDate) => number | null,
) {
  return Array.from({ length: countDaysBetween(from, until) + 1 }, (_, offset) => {
    const date = addDaysToDate(from, offset);
    return { date, precipitationMillimeters: millimetersOn(date) };
  });
}

function repositoryWith(
  millimetersFor: (departmentCode: string, date: CalendarDate) => number | null,
  departmentCodes: readonly string[] = ["20", "24"],
) {
  const requestedPeriods: { from: CalendarDate; until: CalendarDate }[] = [];
  const repository: DailyRainfallRepository = {
    async fetchDailyRainfall(period) {
      requestedPeriods.push(period);
      return {
        departments: departmentCodes.map((departmentCode) => ({
          departmentCode,
          days: dailyRainfall(period.from, period.until, (date) =>
            millimetersFor(departmentCode, date),
          ),
        })),
        provenance: provenanceUntil(period.until),
      };
    },
  };
  return { repository, requestedPeriods };
}

function isRecent(date: CalendarDate) {
  return date.year === 2026;
}

const getDepartmentRainfall = (repository: DailyRainfallRepository) =>
  makeGetDepartmentRainfall({ dailyRainfallRepository: repository })({ today: TODAY });

describe("getDepartmentRainfall", () => {
  it("adds up the last 30 days the source has, for each department capital", async () => {
    const { repository } = repositoryWith((departmentCode, date) => {
      if (isRecent(date) && countDaysBetween(date, LAST_DAY_WITH_DATA) < 0) return null;
      return departmentCode === "20" ? 10 : 1;
    });

    const result = await getDepartmentRainfall(repository);

    if (result.status !== "available") throw new Error("expected rainfall");
    expect(result.data.window).toEqual({
      from: { year: 2026, month: 11, day: 8 },
      until: LAST_DAY_WITH_DATA,
    });
    expect(result.data.departments[0]).toMatchObject({
      departmentCode: "20",
      departmentName: "Piura",
      capitalName: "Piura",
      rainfallMillimeters: 300,
    });
  });

  it("compares with the average of the same dates in 1991-2020", async () => {
    const { repository, requestedPeriods } = repositoryWith((departmentCode, date) => {
      if (isRecent(date)) return countDaysBetween(date, LAST_DAY_WITH_DATA) < 0 ? null : 2;
      return date.year <= 2005 ? 0.1 : 0.3;
    });

    const result = await getDepartmentRainfall(repository);

    expect(requestedPeriods).toHaveLength(31);
    expect(requestedPeriods).toContainEqual({
      from: { year: 1991, month: 11, day: 8 },
      until: { year: 1991, month: 12, day: 7 },
    });
    expect(requestedPeriods).toContainEqual({
      from: { year: 2020, month: 11, day: 8 },
      until: { year: 2020, month: 12, day: 7 },
    });
    if (result.status !== "available") throw new Error("expected rainfall");
    expect(result.data.normalPeriod).toEqual({ firstYear: 1991, lastYear: 2020 });
    const [piura] = result.data.departments;
    expect(piura.normalRainfallMillimeters).toBeCloseTo(6, 6);
    expect(piura.multipleOfNormal).toBeCloseTo(10, 6);
  });

  it("asks for the 45 days before today and keeps the model provenance up to the last day", async () => {
    const { repository, requestedPeriods } = repositoryWith((_, date) =>
      isRecent(date) && countDaysBetween(date, LAST_DAY_WITH_DATA) < 0 ? null : 1,
    );

    const result = await getDepartmentRainfall(repository);

    expect(requestedPeriods[0]).toEqual({
      from: { year: 2026, month: 10, day: 30 },
      until: { year: 2026, month: 12, day: 13 },
    });
    if (result.status !== "available") throw new Error("expected rainfall");
    expect(result.data.provenance).toEqual({
      source: "Open-Meteo, ERA5",
      observedAt: LAST_DAY_WITH_DATA,
      retrievedAt: TODAY,
      kind: "model",
    });
  });

  it("is unavailable when the source cannot be read or has no recent day", async () => {
    const failing: DailyRainfallRepository = {
      fetchDailyRainfall: async () => {
        throw new Error("down");
      },
    };
    const empty = repositoryWith(() => null).repository;

    expect(await getDepartmentRainfall(failing)).toEqual({ status: "unavailable" });
    expect(await getDepartmentRainfall(empty)).toEqual({ status: "unavailable" });
  });

  it("asks for at most 5 years of the normal period at the same time, to respect the source", async () => {
    const { repository } = repositoryWith((_, date) =>
      isRecent(date) && countDaysBetween(date, LAST_DAY_WITH_DATA) < 0 ? null : 1,
    );
    let requestsInFlight = 0;
    let mostRequestsInFlight = 0;
    const countingRepository: DailyRainfallRepository = {
      async fetchDailyRainfall(period) {
        requestsInFlight++;
        mostRequestsInFlight = Math.max(mostRequestsInFlight, requestsInFlight);
        await new Promise((resolve) => setTimeout(resolve, 1));
        requestsInFlight--;
        return repository.fetchDailyRainfall(period);
      },
    };

    const result = await getDepartmentRainfall(countingRepository);

    expect(result.status).toBe("available");
    expect(mostRequestsInFlight).toBe(5);
  });
});
