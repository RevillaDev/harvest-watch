import { describe, expect, it } from "vitest";

import type { EmergencyRecord } from "../../domain/entities/emergency-record";
import type { PublishedEmergencyRecords } from "../../domain/ports/emergency-record-repository";
import { makeGetAffectedZones } from "./get-affected-zones";

const TODAY = { year: 2026, month: 12, day: 13 };

function emergencyIn(
  department: string,
  cropHectaresAffected: number,
  hazard: string,
): EmergencyRecord {
  return {
    occurredOn: { year: 2026, month: 6, day: 30 },
    districtUbigeo: "080101",
    department,
    province: department,
    district: department,
    hazard,
    deaths: 0,
    homelessPeople: 0,
    affectedPeople: 0,
    cropHectaresDestroyed: 0,
    cropHectaresAffected,
    roadKilometersDestroyed: 0,
    roadKilometersAffected: 0,
  };
}

const PUBLISHED: PublishedEmergencyRecords = {
  records: [
    emergencyIn("Cusco", 30, "Lluvias intensas"),
    emergencyIn("Puno", 20, "Lluvias intensas"),
    emergencyIn("Ucayali", 10, "Huaico"),
    emergencyIn("Tumbes", 5, "Granizadas"),
  ],
  provenance: {
    source: "INDECI, datos abiertos",
    observedAt: { year: 2026, month: 6, day: 30 },
    retrievedAt: TODAY,
    kind: "official",
  },
};

function affectedZonesWith(fetchEmergencyRecords: () => Promise<PublishedEmergencyRecords>) {
  return makeGetAffectedZones({
    emergencyRecordRepository: { fetchEmergencyRecords },
    mainHazardCount: 2,
    mostDamagedDepartmentCount: 3,
  })();
}

describe("getAffectedZones", () => {
  it("keeps the main hazards and the most damaged departments", async () => {
    const affectedZones = await affectedZonesWith(async () => PUBLISHED);

    if (affectedZones.status !== "available") {
      throw new Error("expected the affected zones");
    }
    expect(affectedZones.data.mainHazards.map(({ hazard }) => hazard)).toEqual([
      "Lluvias intensas",
      "Granizadas",
    ]);
    expect(affectedZones.data.mostDamagedDepartments.map(({ department }) => department)).toEqual([
      "Cusco",
      "Puno",
      "Ucayali",
    ]);
    expect(affectedZones.data.departmentCount).toBe(4);
    expect(affectedZones.data.totals.emergencies).toBe(4);
  });

  it("labels the sums as calculated from INDECI's records, dated by the last record", async () => {
    const affectedZones = await affectedZonesWith(async () => PUBLISHED);

    expect(affectedZones).toMatchObject({
      status: "available",
      data: {
        provenance: {
          source: "INDECI, datos abiertos",
          observedAt: { year: 2026, month: 6, day: 30 },
          retrievedAt: TODAY,
          kind: "calculated",
        },
      },
    });
  });

  it("is unavailable, instead of failing the screen, when INDECI cannot be read", async () => {
    expect(await affectedZonesWith(() => Promise.reject(new Error("timeout")))).toEqual({
      status: "unavailable",
    });
  });
});
