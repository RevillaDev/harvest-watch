import { describe, expect, it } from "vitest";

import { InvalidSourcePayloadError } from "~/shared/infrastructure/errors/invalid-source-payload-error";

import { createRecordedRainfallNormalRepository } from "./recorded-rainfall-normal-repository.server";

const RECORD = {
  source: "Open-Meteo, ERA5",
  licence: "Open-Meteo.com (CC BY 4.0); ERA5, Copernicus Climate Change Service",
  period: { firstYear: 1991, lastYear: 2020 },
  generatedOn: "2026-12-15",
  method: "Average of the ERA5 daily precipitation of each day of the year.",
  departments: [
    {
      departmentCode: "20",
      latitude: -5.18192,
      longitude: -80.65715,
      dailyNormalMillimeters: { "01-01": 0.513, "02-29": 1.2, "12-31": 0.37 },
    },
  ],
};

describe("createRecordedRainfallNormalRepository", () => {
  it("reads the normal rain of each day of the year per department", async () => {
    const { departments, period } = await createRecordedRainfallNormalRepository({
      record: RECORD,
    }).fetchRainfallNormals();

    expect(period).toEqual({ firstYear: 1991, lastYear: 2020 });
    expect(departments).toEqual([
      {
        departmentCode: "20",
        dailyNormals: [
          { month: 1, day: 1, millimeters: 0.513 },
          { month: 2, day: 29, millimeters: 1.2 },
          { month: 12, day: 31, millimeters: 0.37 },
        ],
      },
    ]);
  });

  it("says the normal is calculated from ERA5 and dated by the end of the period", async () => {
    const { provenance } = await createRecordedRainfallNormalRepository({
      record: RECORD,
    }).fetchRainfallNormals();

    expect(provenance).toEqual({
      source: "Open-Meteo, ERA5",
      observedAt: { year: 2020, month: 12, day: 31 },
      retrievedAt: { year: 2026, month: 12, day: 15 },
      kind: "calculated",
    });
  });

  it("gives no department while the record has not been generated", async () => {
    const { departments } = await createRecordedRainfallNormalRepository({
      record: { ...RECORD, generatedOn: null, departments: [] },
    }).fetchRainfallNormals();

    expect(departments).toEqual([]);
  });

  it("rejects a record with a day that is not a day of the year", async () => {
    const repository = createRecordedRainfallNormalRepository({
      record: {
        ...RECORD,
        departments: [{ ...RECORD.departments[0], dailyNormalMillimeters: { "13-01": 1 } }],
      },
    });

    await expect(repository.fetchRainfallNormals()).rejects.toThrow(InvalidSourcePayloadError);
  });
});
