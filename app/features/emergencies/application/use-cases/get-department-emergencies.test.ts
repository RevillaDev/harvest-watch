import { describe, expect, it } from "vitest";

import type { EmergencyRecord } from "../../domain/entities/emergency-record";
import type { PublishedEmergencyRecords } from "../../domain/ports/emergency-record-repository";
import type { EmergencyDatasets } from "../select-emergencies";
import { makeGetDepartmentEmergencies } from "./get-department-emergencies";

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
    emergency({ occurredOn: { year: 2026, month: 1, day: 1 }, affectedPeople: 100 }),
    emergency({
      districtUbigeo: "200207",
      district: "Paimas",
      affectedPeople: 5480,
      cropHectaresDestroyed: 5,
      cropHectaresAffected: 10,
    }),
    emergency({
      occurredOn: { year: 2026, month: 6, day: 30 },
      districtUbigeo: "080101",
      department: "Cusco",
      province: "Cusco",
      district: "Cusco",
      hazard: "Helada",
      affectedPeople: 9999,
      cropHectaresAffected: 446,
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

describe("getDepartmentEmergencies", () => {
  it("adds up the damage of every department, by the UBIGEO of its districts", async () => {
    const result = await makeGetDepartmentEmergencies({
      datasets: datasetsAnswering(async () => PUBLISHED),
    })();

    if (result.status !== "available") throw new Error("expected emergencies");
    expect(result.data.period).toEqual({
      from: { year: 2026, month: 1, day: 1 },
      until: { year: 2026, month: 6, day: 30 },
    });
    expect(
      result.data.departments.map((department) => [
        department.departmentCode,
        department.damage.emergencies,
        department.damage.affectedPeople,
        department.damage.cropHectaresDamaged,
      ]),
    ).toEqual([
      ["08", 1, 9999, 446],
      ["20", 2, 5580, 15],
    ]);
    expect(result.data.provenance).toEqual({ ...PROVENANCE, kind: "calculated" });
  });

  it("is unavailable when the records cannot be read or are empty", async () => {
    const failing = await makeGetDepartmentEmergencies({
      datasets: datasetsAnswering(async () => {
        throw new Error("down");
      }),
    })();
    const empty = await makeGetDepartmentEmergencies({
      datasets: datasetsAnswering(async () => ({ records: [], provenance: PROVENANCE })),
    })();

    expect(failing).toEqual({ status: "unavailable" });
    expect(empty).toEqual({ status: "unavailable" });
  });
});
