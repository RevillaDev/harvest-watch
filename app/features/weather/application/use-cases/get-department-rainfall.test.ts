import { describe, expect, it } from "vitest";

import {
  addDaysToDate,
  type CalendarDate,
  countDaysBetween,
} from "~/shared/domain/value-objects/calendar-date";

import type { DailyRainfallRepository } from "../../domain/ports/daily-rainfall-repository";
import type { RainfallNormalRepository } from "../../domain/ports/rainfall-normal-repository";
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

const NORMALS_PROVENANCE = {
  source: "Open-Meteo, ERA5",
  observedAt: { year: 2020, month: 12, day: 31 },
  retrievedAt: { year: 2026, month: 12, day: 15 },
  kind: "calculated" as const,
};

function normalsOf(
  millimetersPerDayByDepartment: Record<string, number>,
): RainfallNormalRepository {
  return {
    async fetchRainfallNormals() {
      return {
        period: { firstYear: 1991, lastYear: 2020 },
        departments: Object.entries(millimetersPerDayByDepartment).map(
          ([departmentCode, millimeters]) => ({
            departmentCode,
            dailyNormals: dailyRainfall(
              { year: 2024, month: 1, day: 1 },
              { year: 2024, month: 12, day: 31 },
              () => millimeters,
            ).map(({ date }) => ({ month: date.month, day: date.day, millimeters })),
          }),
        ),
        provenance: NORMALS_PROVENANCE,
      };
    },
  };
}

const getDepartmentRainfall = (
  repository: DailyRainfallRepository,
  rainfallNormalRepository: RainfallNormalRepository = normalsOf({}),
) =>
  makeGetDepartmentRainfall({ dailyRainfallRepository: repository, rainfallNormalRepository })({
    today: TODAY,
  });

describe("getDepartmentRainfall", () => {
  it("adds up the last 30 days the source has, for each department capital, without a normal when none is recorded", async () => {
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
      normalRainfallMillimeters: null,
      multipleOfNormal: null,
    });
  });

  it("compares with the recorded 1991-2020 normal of the same dates", async () => {
    const { repository } = repositoryWith((_, date) =>
      countDaysBetween(date, LAST_DAY_WITH_DATA) < 0 ? null : 2,
    );

    const result = await getDepartmentRainfall(repository, normalsOf({ "20": 0.2 }));

    if (result.status !== "available") throw new Error("expected rainfall");
    expect(result.data.normalPeriod).toEqual({ firstYear: 1991, lastYear: 2020 });
    expect(result.data.normalProvenance).toEqual(NORMALS_PROVENANCE);
    const [piura, tumbes] = result.data.departments;
    expect(piura.normalRainfallMillimeters).toBeCloseTo(6, 6);
    expect(piura.multipleOfNormal).toBeCloseTo(10, 6);
    expect(tumbes.normalRainfallMillimeters).toBeNull();
    expect(tumbes.multipleOfNormal).toBeNull();
  });

  it("keeps the rain of each day of the window, for the day-by-day chart", async () => {
    const { repository } = repositoryWith((_, date) =>
      countDaysBetween(date, LAST_DAY_WITH_DATA) < 0 ? null : date.day / 10,
    );

    const result = await getDepartmentRainfall(repository);

    if (result.status !== "available") throw new Error("expected rainfall");
    const [piura] = result.data.departments;
    expect(piura.days).toHaveLength(30);
    expect(piura.days[0]).toEqual({
      date: { year: 2026, month: 11, day: 8 },
      precipitationMillimeters: 0.8,
    });
    expect(piura.days.at(-1)).toEqual({ date: LAST_DAY_WITH_DATA, precipitationMillimeters: 0.7 });
  });

  it("asks only for the 45 days before today and keeps the model provenance up to the last day", async () => {
    const { repository, requestedPeriods } = repositoryWith((_, date) =>
      isRecent(date) && countDaysBetween(date, LAST_DAY_WITH_DATA) < 0 ? null : 1,
    );

    const result = await getDepartmentRainfall(repository);

    expect(requestedPeriods).toEqual([
      { from: { year: 2026, month: 10, day: 30 }, until: { year: 2026, month: 12, day: 13 } },
    ]);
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
});
