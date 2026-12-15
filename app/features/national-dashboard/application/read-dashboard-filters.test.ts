import { describe, expect, it } from "vitest";

import { readDashboardFilters } from "./read-dashboard-filters";

describe("readDashboardFilters", () => {
  it("shows the whole country and the 7-day forecast when nothing is chosen", () => {
    expect(readDashboardFilters({ regionSearchValue: null, periodSearchValue: null })).toEqual({
      departmentCode: null,
      rainPeriod: "next-7-days",
    });
  });

  it("reads a department code and each rain period", () => {
    expect(readDashboardFilters({ regionSearchValue: "20", periodSearchValue: "hoy" })).toEqual({
      departmentCode: "20",
      rainPeriod: "today",
    });
    expect(
      readDashboardFilters({ regionSearchValue: "01", periodSearchValue: "30-dias" }).rainPeriod,
    ).toBe("last-30-days");
    expect(
      readDashboardFilters({ regionSearchValue: "25", periodSearchValue: "7-dias" }).rainPeriod,
    ).toBe("next-7-days");
  });

  it("falls back to the whole country and the default period for unknown values", () => {
    for (const regionSearchValue of ["", "00", "26", "150000", "lima", "1"]) {
      expect(readDashboardFilters({ regionSearchValue, periodSearchValue: "manana" })).toEqual({
        departmentCode: null,
        rainPeriod: "next-7-days",
      });
    }
  });
});
