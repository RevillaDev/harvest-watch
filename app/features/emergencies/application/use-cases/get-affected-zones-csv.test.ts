import { describe, expect, it } from "vitest";

import type { EmergencyRecord } from "../../domain/entities/emergency-record";
import type { PublishedEmergencyRecords } from "../../domain/ports/emergency-record-repository";
import { makeGetAffectedZonesCsv } from "./get-affected-zones-csv";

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
    emergency({
      occurredOn: { year: 2026, month: 1, day: 2 },
      affectedPeople: 40,
      homelessPeople: 10,
      cropHectaresDestroyed: 0.1,
      cropHectaresAffected: 3.13,
      roadKilometersAffected: 1.066,
    }),
    emergency({
      districtUbigeo: "080601",
      province: "Canchis",
      district: "Sicuani",
      hazard: "Inundación por desborde de rio",
      cropHectaresAffected: 12,
    }),
    emergency({
      occurredOn: { year: 2026, month: 6, day: 30 },
      districtUbigeo: "200101",
      department: "Piura",
      province: "Piura",
      district: "Piura",
      hazard: "Inundación por desborde de canales",
      cropHectaresAffected: 2.5,
    }),
  ],
  provenance: {
    source: "INDECI, datos abiertos",
    observedAt: { year: 2026, month: 6, day: 30 },
    retrievedAt: TODAY,
    kind: "official",
  },
};

const SOURCE_FIELDS = [
  "2026-01-02",
  "2026-06-30",
  "INDECI, datos abiertos",
  "2026-12-13",
  "Calculado por Harvest Watch a partir de dato oficial",
];

const HISTORY: PublishedEmergencyRecords = {
  records: [
    emergency({
      occurredOn: { year: 2003, month: 2, day: 11 },
      hazard: "Lluvia intensa",
      hazardCatalogue: "grouped",
      cropHectaresAffected: 8,
    }),
    emergency({ occurredOn: { year: 2025, month: 12, day: 31 }, hazardCatalogue: "grouped" }),
  ],
  provenance: {
    source: "INDECI, datos abiertos",
    observedAt: { year: 2025, month: 12, day: 31 },
    retrievedAt: TODAY,
    kind: "official",
  },
};

function getCsv(
  selection: { periodCode?: string | null; hazardCode: string | null; regionCode: string | null },
  fetchEmergencyRecords: () => Promise<PublishedEmergencyRecords> = async () => PUBLISHED,
) {
  return makeGetAffectedZonesCsv({
    datasets: [
      {
        code: "2026-i",
        label: "Ene–jun 2026",
        emergencyRecordRepository: { fetchEmergencyRecords },
      },
      {
        code: "2003-2025",
        label: "2003–2025",
        emergencyRecordRepository: { fetchEmergencyRecords: async () => HISTORY },
      },
    ],
  })({ periodCode: null, ...selection, today: TODAY });
}

function rowsOf(content: string): string[][] {
  return content
    .replace(/^\uFEFF/, "")
    .split("\r\n")
    .filter((line) => line !== "")
    .map((line) =>
      [...line.matchAll(/(?:^|,)("(?:[^"]|"")*"|[^,]*)/g)].map(([, field]) =>
        field.startsWith('"') ? field.slice(1, -1).replaceAll('""', '"') : field,
      ),
    );
}

describe("getAffectedZonesCsv", () => {
  it("gives every region with its damage, the most cropland damaged first", async () => {
    const csv = await getCsv({ hazardCode: null, regionCode: null });

    expect(csv?.fileName).toBe("zonas-afectadas-peru-2026-12-13.csv");
    expect(rowsOf(csv?.content ?? "")).toEqual([
      [
        "Región",
        "Emergencias",
        "Emergencias por lluvias intensas",
        "Afectados",
        "Damnificados",
        "Ha de cultivo destruidas",
        "Ha de cultivo dañadas (destruidas + afectadas)",
        "Km de vías dañadas (destruidos + afectados)",
        "Tipo de peligro",
        "Desde",
        "Hasta",
        "Fuente",
        "Fecha de consulta",
        "Tipo de dato",
      ],
      ["Cusco", "2", "1", "40", "10", "0.1", "15.23", "1.066", "Todos", ...SOURCE_FIELDS],
      ["Piura", "1", "0", "0", "0", "0", "2.5", "0", "Todos", ...SOURCE_FIELDS],
    ]);
  });

  it("gives every district of the chosen region, with the hazard type applied", async () => {
    const csv = await getCsv({ hazardCode: "inundacion", regionCode: "cusco" });

    expect(csv?.fileName).toBe("zonas-afectadas-cusco-inundacion-2026-12-13.csv");
    const [header, ...rows] = rowsOf(csv?.content ?? "");
    expect(header.slice(0, 5)).toEqual([
      "Región",
      "Provincia",
      "Distrito",
      "UBIGEO",
      "Emergencias",
    ]);
    expect(rows).toEqual([
      [
        "Cusco",
        "Canchis",
        "Sicuani",
        "080601",
        "1",
        "0",
        "0",
        "0",
        "0",
        "12",
        "0",
        "Inundación",
        ...SOURCE_FIELDS,
      ],
    ]);
  });

  it("names the period in the file and its rows when it is not the latest file", async () => {
    const csv = await getCsv({ periodCode: "2003-2025", hazardCode: null, regionCode: null });

    expect(csv?.fileName).toBe("zonas-afectadas-peru-2003-2025-2026-12-13.csv");
    expect(rowsOf(csv?.content ?? "")[1]).toEqual([
      "Cusco",
      "2",
      "1",
      "0",
      "0",
      "0",
      "8",
      "0",
      "Todos",
      "2003-02-11",
      "2025-12-31",
      "INDECI, datos abiertos",
      "2026-12-13",
      "Calculado por Harvest Watch a partir de dato oficial",
    ]);
  });

  it("is missing when INDECI cannot be read", async () => {
    expect(
      await getCsv({ hazardCode: null, regionCode: null }, () =>
        Promise.reject(new Error("timeout")),
      ),
    ).toBeNull();
  });
});
