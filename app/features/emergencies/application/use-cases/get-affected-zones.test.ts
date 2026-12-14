import { describe, expect, it } from "vitest";

import type { EmergencyRecord } from "../../domain/entities/emergency-record";
import type { PublishedEmergencyRecords } from "../../domain/ports/emergency-record-repository";
import { makeGetAffectedZones } from "./get-affected-zones";

const TODAY = { year: 2026, month: 12, day: 13 };

function emergency(overrides: Partial<EmergencyRecord>): EmergencyRecord {
  return {
    occurredOn: { year: 2026, month: 3, day: 10 },
    districtUbigeo: "080101",
    department: "Cusco",
    province: "Cusco",
    district: "Cusco",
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

const PUBLISHED: PublishedEmergencyRecords = {
  records: [
    emergency({ occurredOn: { year: 2026, month: 1, day: 2 }, cropHectaresAffected: 30 }),
    emergency({
      districtUbigeo: "080601",
      province: "Canchis",
      district: "Sicuani",
      hazard: "Inundación por desborde de rio",
      cropHectaresAffected: 12,
    }),
    emergency({
      districtUbigeo: "080602",
      province: "Canchis",
      district: "Checacupe",
      hazard: "Inundación por desborde de canales",
      cropHectaresAffected: 4,
    }),
    emergency({
      districtUbigeo: "210101",
      department: "Puno",
      province: "Puno",
      district: "Puno",
      cropHectaresAffected: 20,
    }),
    emergency({
      districtUbigeo: "250101",
      department: "Ucayali",
      province: "Coronel Portillo",
      district: "Callería",
      hazard: "Huaico",
      cropHectaresAffected: 10,
    }),
    emergency({
      occurredOn: { year: 2026, month: 6, day: 30 },
      districtUbigeo: "020101",
      department: "Áncash",
      province: "Huaraz",
      district: "Huaraz",
      hazard: "Granizadas",
      cropHectaresAffected: 5,
    }),
  ],
  provenance: {
    source: "INDECI, datos abiertos",
    observedAt: { year: 2026, month: 6, day: 30 },
    retrievedAt: TODAY,
    kind: "official",
  },
};

const HISTORY: PublishedEmergencyRecords = {
  records: [
    emergency({
      occurredOn: { year: 2003, month: 2, day: 11 },
      hazard: "Lluvia intensa",
      hazardCatalogue: "grouped",
      cropHectaresAffected: 8,
    }),
    emergency({
      occurredOn: { year: 2005, month: 7, day: 1 },
      department: "Puno",
      hazard: "Bajas temperaturas",
      hazardCatalogue: "grouped",
      cropHectaresAffected: 50,
    }),
  ],
  provenance: {
    source: "INDECI, datos abiertos",
    observedAt: { year: 2005, month: 7, day: 1 },
    retrievedAt: TODAY,
    kind: "official",
  },
};

type Selection = {
  periodCode: string | null;
  hazardCode: string | null;
  regionCode: string | null;
};

const NO_SELECTION: Selection = { periodCode: null, hazardCode: null, regionCode: null };

async function affectedZonesFor(
  selection: Partial<Selection>,
  fetchEmergencyRecords: () => Promise<PublishedEmergencyRecords> = async () => PUBLISHED,
  fetchHistory: () => Promise<PublishedEmergencyRecords> = async () => HISTORY,
) {
  const affectedZones = await makeGetAffectedZones({
    datasets: [
      {
        code: "2026-i",
        label: "Ene–jun 2026",
        emergencyRecordRepository: { fetchEmergencyRecords },
      },
      {
        code: "2003-2025",
        label: "2003–2025",
        emergencyRecordRepository: { fetchEmergencyRecords: fetchHistory },
      },
    ],
    mainHazardCount: 2,
    mostDamagedDepartmentCount: 3,
    mostDamagedDistrictCount: 1,
  })({ ...NO_SELECTION, ...selection });
  return affectedZones;
}

async function availableAffectedZonesFor(selection: Partial<Selection>) {
  const affectedZones = await affectedZonesFor(selection);
  if (affectedZones.status !== "available") {
    throw new Error("expected the affected zones");
  }
  return affectedZones.data;
}

describe("getAffectedZones", () => {
  it("keeps the main hazards and the most damaged departments", async () => {
    const affectedZones = await availableAffectedZonesFor(NO_SELECTION);

    expect(affectedZones.mainHazards.map(({ hazard }) => hazard)).toEqual([
      "Lluvias intensas",
      "Granizadas",
    ]);
    expect(affectedZones.mostDamagedDepartments.map(({ department }) => department)).toEqual([
      "Cusco",
      "Puno",
      "Ucayali",
    ]);
    expect(affectedZones.departmentCount).toBe(4);
    expect(affectedZones.totals.emergencies).toBe(6);
  });

  it("offers the hazard types and every region of the file, in alphabetical order", async () => {
    const affectedZones = await availableAffectedZonesFor(NO_SELECTION);

    expect(affectedZones.hazardTypes.map(({ code }) => code)).toEqual([
      "lluvias-intensas",
      "inundacion",
      "huaico",
      "deslizamiento",
      "sequia",
      "helada",
    ]);
    expect(affectedZones.regions).toEqual([
      { code: "ancash", name: "Áncash" },
      { code: "cusco", name: "Cusco" },
      { code: "puno", name: "Puno" },
      { code: "ucayali", name: "Ucayali" },
    ]);
    expect(affectedZones.filters).toEqual({
      period: { code: "2026-i", label: "Ene–jun 2026" },
      hazardType: null,
      region: null,
    });
    expect(affectedZones.selectedRegion).toBeNull();
  });

  it("counts only the emergencies of the chosen hazard type, over the whole period", async () => {
    const affectedZones = await availableAffectedZonesFor({
      hazardCode: "inundacion",
      regionCode: null,
    });

    expect(affectedZones.totals).toEqual({
      emergencies: 2,
      cropHectaresDamaged: 16,
      homelessPeople: 0,
      deaths: 0,
    });
    expect(affectedZones.mostDamagedDepartments.map(({ department }) => department)).toEqual([
      "Cusco",
    ]);
    expect(affectedZones.period).toEqual({
      from: { year: 2026, month: 1, day: 2 },
      until: { year: 2026, month: 6, day: 30 },
    });
    expect(affectedZones.timeline.unit).toBe("month");
    expect(affectedZones.timeline.points.map(({ emergencies }) => emergencies)).toEqual([
      0, 0, 2, 0, 0, 0,
    ]);
    expect(affectedZones.filters.hazardType).toEqual({
      code: "inundacion",
      label: "Inundación",
      coveredHazards: ["Inundación por desborde de canales", "Inundación por desborde de rio"],
      isRecordedInPeriod: true,
    });
  });

  it("ignores an unknown hazard type", async () => {
    const affectedZones = await availableAffectedZonesFor({
      hazardCode: "sismo",
      regionCode: null,
    });

    expect(affectedZones.filters.hazardType).toBeNull();
    expect(affectedZones.totals.emergencies).toBe(6);
  });

  it("gives the most damaged districts of the chosen region, with the hazard type applied", async () => {
    const affectedZones = await availableAffectedZonesFor({
      hazardCode: "inundacion",
      regionCode: "cusco",
    });

    expect(affectedZones.filters.region).toEqual({ code: "cusco", name: "Cusco" });
    expect(affectedZones.selectedRegion).toMatchObject({
      name: "Cusco",
      districtCount: 2,
      mostDamagedDistricts: [{ district: "Sicuani", province: "Canchis", cropHectaresDamaged: 12 }],
    });
    expect(affectedZones.totals.emergencies).toBe(2);
  });

  it("gives no districts for an unknown region", async () => {
    const affectedZones = await availableAffectedZonesFor({
      hazardCode: null,
      regionCode: "atlantida",
    });

    expect(affectedZones.filters.region).toBeNull();
    expect(affectedZones.selectedRegion).toBeNull();
  });

  it("offers the periods and uses the first one when none or an unknown one is chosen", async () => {
    const affectedZones = await availableAffectedZonesFor({ periodCode: "1990" });

    expect(affectedZones.periods).toEqual([
      { code: "2026-i", label: "Ene–jun 2026" },
      { code: "2003-2025", label: "2003–2025" },
    ]);
    expect(affectedZones.filters.period).toEqual({ code: "2026-i", label: "Ene–jun 2026" });
    expect(affectedZones.totals.emergencies).toBe(6);
  });

  it("reads only the history file for 2003–2025 and counts it per year", async () => {
    const affectedZones = await affectedZonesFor({ periodCode: "2003-2025" }, () =>
      Promise.reject(new Error("the semester file must not be read")),
    );

    if (affectedZones.status !== "available") {
      throw new Error("expected the affected zones");
    }
    expect(affectedZones.data.filters.period).toEqual({ code: "2003-2025", label: "2003–2025" });
    expect(affectedZones.data.timeline).toEqual({
      unit: "year",
      points: [
        { year: 2003, emergencies: 1 },
        { year: 2004, emergencies: 0 },
        { year: 2005, emergencies: 1 },
      ],
    });
    expect(affectedZones.data.mostDamagedDepartments[1]).toMatchObject({
      department: "Cusco",
      heavyRainEmergencies: 1,
    });
  });

  it("says Helada is not recorded in 2003–2025 and counts nothing for it", async () => {
    const affectedZones = await availableAffectedZonesFor({
      periodCode: "2003-2025",
      hazardCode: "helada",
    });

    expect(affectedZones.filters.hazardType).toEqual({
      code: "helada",
      label: "Helada",
      coveredHazards: [],
      isRecordedInPeriod: false,
    });
    expect(affectedZones.totals.emergencies).toBe(0);
  });

  it("labels the sums as calculated from INDECI's records, dated by the last record", async () => {
    expect(await affectedZonesFor(NO_SELECTION)).toMatchObject({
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
    expect(await affectedZonesFor({}, () => Promise.reject(new Error("timeout")))).toEqual({
      status: "unavailable",
    });
  });
});
