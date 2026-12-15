import { describe, expect, it } from "vitest";

import type { EmergencyRecord } from "../../domain/entities/emergency-record";
import type { PublishedEmergencyRecords } from "../../domain/ports/emergency-record-repository";
import type { EmergencyDatasets } from "../select-emergencies";
import { makeGetRegionEmergencies } from "./get-region-emergencies";

function emergency(overrides: Partial<EmergencyRecord>): EmergencyRecord {
  return {
    occurredOn: { year: 2026, month: 3, day: 10 },
    districtUbigeo: "200101",
    department: "Piura",
    province: "Piura",
    district: "Piura",
    hazard: "Lluvias intensas",
    hazardCatalogue: "detailed",
    deaths: 0,
    homelessPeople: 0,
    affectedPeople: 0,
    cropHectaresDestroyed: 0,
    cropHectaresAffected: 0,
    roadKilometersDestroyed: 0,
    roadKilometersAffected: 0,
    ...overrides,
  };
}

const PROVENANCE = {
  source: "INDECI, datos abiertos",
  observedAt: { year: 2026, month: 6, day: 30 },
  retrievedAt: { year: 2026, month: 12, day: 14 },
  kind: "official" as const,
};

const PUBLISHED: PublishedEmergencyRecords = {
  records: [
    emergency({ occurredOn: { year: 2026, month: 1, day: 1 }, affectedPeople: 100, deaths: 1 }),
    emergency({
      districtUbigeo: "200207",
      province: "Ayabaca",
      district: "Paimas",
      affectedPeople: 5480,
      cropHectaresDestroyed: 5,
      cropHectaresAffected: 10,
    }),
    emergency({
      districtUbigeo: "200401",
      province: "Morropón",
      district: "Chulucanas",
      hazard: "Inundación",
      affectedPeople: 1724,
      cropHectaresAffected: 990,
    }),
    emergency({
      occurredOn: { year: 2026, month: 6, day: 30 },
      districtUbigeo: "080101",
      department: "Cusco",
      province: "Cusco",
      district: "Cusco",
      affectedPeople: 9999,
    }),
  ],
  provenance: PROVENANCE,
};

function datasetsAnswering(read: () => Promise<PublishedEmergencyRecords>): EmergencyDatasets {
  return [
    {
      code: "2026-i",
      label: "Ene–jun 2026",
      emergencyRecordRepository: { fetchEmergencyRecords: read },
    },
  ];
}

const getRegionEmergencies = (datasets: EmergencyDatasets) =>
  makeGetRegionEmergencies({ datasets, mostAffectedDistrictCount: 2 });

describe("getRegionEmergencies", () => {
  it("adds up the emergencies of the department, by its UBIGEO, over the latest period", async () => {
    const result = await getRegionEmergencies(datasetsAnswering(async () => PUBLISHED))({
      areaCode: "20",
    });

    if (result.status !== "available") throw new Error("expected emergencies");
    expect(result.data.period).toEqual({
      from: { year: 2026, month: 1, day: 1 },
      until: { year: 2026, month: 6, day: 30 },
    });
    expect(result.data.damage).toMatchObject({
      emergencies: 3,
      heavyRainEmergencies: 2,
      affectedPeople: 7304,
      cropHectaresDestroyed: 5,
      cropHectaresDamaged: 1005,
    });
    expect(result.data.deaths).toBe(1);
    expect(result.data.provenance).toEqual({ ...PROVENANCE, kind: "calculated" });
  });

  it("lists the districts with the most affected people first", async () => {
    const result = await getRegionEmergencies(datasetsAnswering(async () => PUBLISHED))({
      areaCode: "20",
    });

    if (result.status !== "available") throw new Error("expected emergencies");
    expect(
      result.data.mostAffectedDistricts.map((district) => [
        district.district,
        district.affectedPeople,
      ]),
    ).toEqual([
      ["Paimas", 5480],
      ["Chulucanas", 1724],
    ]);
    expect(result.data.districtCount).toBe(3);
  });

  it("adds up only the province or the district chosen, by the start of its UBIGEO", async () => {
    const read = getRegionEmergencies(datasetsAnswering(async () => PUBLISHED));

    const province = await read({ areaCode: "2004" });
    const district = await read({ areaCode: "200207" });

    if (province.status !== "available" || district.status !== "available") {
      throw new Error("expected emergencies");
    }
    expect(province.data.damage).toMatchObject({ emergencies: 1, affectedPeople: 1724 });
    expect(province.data.mostAffectedDistricts.map((row) => row.district)).toEqual(["Chulucanas"]);
    expect(district.data.damage).toMatchObject({ emergencies: 1, affectedPeople: 5480 });
    expect(district.data.districtCount).toBe(1);
    expect(district.data.period).toEqual({
      from: { year: 2026, month: 1, day: 1 },
      until: { year: 2026, month: 6, day: 30 },
    });
  });

  it("gives zero emergencies for a department without records, and is unavailable on errors", async () => {
    const empty = await getRegionEmergencies(datasetsAnswering(async () => PUBLISHED))({
      areaCode: "23",
    });
    const failing = await getRegionEmergencies(
      datasetsAnswering(async () => {
        throw new Error("down");
      }),
    )({ areaCode: "20" });

    if (empty.status !== "available") throw new Error("expected emergencies");
    expect(empty.data.damage.emergencies).toBe(0);
    expect(empty.data.mostAffectedDistricts).toEqual([]);
    expect(failing).toEqual({ status: "unavailable" });
  });
});
