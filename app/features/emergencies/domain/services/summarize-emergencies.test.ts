import { describe, expect, it } from "vitest";

import type { EmergencyRecord } from "../entities/emergency-record";
import {
  countPerYear,
  findEmergencyPeriod,
  summarizeDistricts,
  summarizeEmergencies,
} from "./summarize-emergencies";

function emergency(overrides: Partial<EmergencyRecord>): EmergencyRecord {
  return {
    occurredOn: { year: 2026, month: 1, day: 15 },
    districtUbigeo: "010101",
    department: "Amazonas",
    province: "Chachapoyas",
    district: "Chachapoyas",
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

const RECORDS: readonly EmergencyRecord[] = [
  emergency({
    occurredOn: { year: 2026, month: 3, day: 2 },
    districtUbigeo: "080101",
    department: "Cusco",
    province: "Cusco",
    district: "Cusco",
    deaths: 1,
    homelessPeople: 10,
    affectedPeople: 40,
    cropHectaresDestroyed: 0.1,
    cropHectaresAffected: 3.13,
    roadKilometersDestroyed: 0.7,
    roadKilometersAffected: 0.05,
  }),
  emergency({
    occurredOn: { year: 2026, month: 1, day: 1 },
    districtUbigeo: "080601",
    department: "Cusco",
    province: "Canchis",
    district: "Sicuani",
    hazard: "Granizadas",
    cropHectaresAffected: 0.2,
  }),
  emergency({
    occurredOn: { year: 2026, month: 3, day: 30 },
    districtUbigeo: "200101",
    department: "Piura",
    province: "Piura",
    district: "Piura",
    hazard: "Incendios urbanos",
    deaths: 2,
    homelessPeople: 5,
    affectedPeople: 7,
  }),
  emergency({
    occurredOn: { year: 2026, month: 6, day: 30 },
    districtUbigeo: "200101",
    department: "Piura",
    province: "Piura",
    district: "Piura",
    cropHectaresDestroyed: 1.5,
  }),
];

const FIRST_HALF_OF_2026 = {
  from: { year: 2026, month: 1, day: 1 },
  until: { year: 2026, month: 6, day: 30 },
};

describe("findEmergencyPeriod", () => {
  it("gives the first and last day the records cover", () => {
    expect(findEmergencyPeriod(RECORDS)).toEqual(FIRST_HALF_OF_2026);
  });

  it("has no period without records", () => {
    expect(findEmergencyPeriod([])).toBeNull();
  });
});

describe("summarizeEmergencies", () => {
  it("adds up the national totals", () => {
    expect(summarizeEmergencies(RECORDS, FIRST_HALF_OF_2026).totals).toEqual({
      emergencies: 4,
      cropHectaresDamaged: 4.93,
      homelessPeople: 15,
      deaths: 3,
    });
  });

  it("counts the emergencies of every month of the period, with no gap", () => {
    expect(summarizeEmergencies(RECORDS, FIRST_HALF_OF_2026).monthly).toEqual([
      { month: { year: 2026, month: 1 }, emergencies: 1 },
      { month: { year: 2026, month: 2 }, emergencies: 0 },
      { month: { year: 2026, month: 3 }, emergencies: 2 },
      { month: { year: 2026, month: 4 }, emergencies: 0 },
      { month: { year: 2026, month: 5 }, emergencies: 0 },
      { month: { year: 2026, month: 6 }, emergencies: 1 },
    ]);
  });

  it("keeps the months of the period when only some records are summarized", () => {
    const hailOnly = RECORDS.filter((record) => record.hazard === "Granizadas");

    expect(
      summarizeEmergencies(hailOnly, FIRST_HALF_OF_2026).monthly.map(
        ({ emergencies }) => emergencies,
      ),
    ).toEqual([1, 0, 0, 0, 0, 0]);
  });

  it("ranks the hazards by number of emergencies, then by name", () => {
    expect(summarizeEmergencies(RECORDS, FIRST_HALF_OF_2026).hazards).toEqual([
      { hazard: "Lluvias intensas", emergencies: 2 },
      { hazard: "Granizadas", emergencies: 1 },
      { hazard: "Incendios urbanos", emergencies: 1 },
    ]);
  });

  it("gives the damage of each department, the most cropland damaged first", () => {
    expect(summarizeEmergencies(RECORDS, FIRST_HALF_OF_2026).departments).toEqual([
      {
        regionCode: "cusco",
        department: "Cusco",
        emergencies: 2,
        heavyRainEmergencies: 1,
        affectedPeople: 40,
        homelessPeople: 10,
        cropHectaresDestroyed: 0.1,
        cropHectaresDamaged: 3.43,
        roadKilometersDamaged: 0.75,
      },
      {
        regionCode: "piura",
        department: "Piura",
        emergencies: 2,
        heavyRainEmergencies: 1,
        affectedPeople: 7,
        homelessPeople: 5,
        cropHectaresDestroyed: 1.5,
        cropHectaresDamaged: 1.5,
        roadKilometersDamaged: 0,
      },
    ]);
  });

  it("keeps the thousandths INDECI publishes for kilometres", () => {
    const summary = summarizeEmergencies(
      [emergency({ roadKilometersAffected: 1.066 }), emergency({ roadKilometersAffected: 1.066 })],
      FIRST_HALF_OF_2026,
    );

    expect(summary.departments[0].roadKilometersDamaged).toBe(2.132);
  });
});

describe("counting the history", () => {
  it("counts the emergencies of every year of the period, with no gap", () => {
    const history = [
      emergency({ occurredOn: { year: 2003, month: 2, day: 11 } }),
      emergency({ occurredOn: { year: 2003, month: 12, day: 31 } }),
      emergency({ occurredOn: { year: 2005, month: 1, day: 1 } }),
    ];

    expect(
      countPerYear(history, {
        from: { year: 2003, month: 1, day: 1 },
        until: { year: 2005, month: 12, day: 31 },
      }),
    ).toEqual([
      { year: 2003, emergencies: 2 },
      { year: 2004, emergencies: 0 },
      { year: 2005, emergencies: 1 },
    ]);
  });

  it("counts the broad heavy rain category of 2003–2025 as heavy rain", () => {
    const summary = summarizeEmergencies(
      [emergency({ hazard: "Lluvia intensa", hazardCatalogue: "grouped" })],
      FIRST_HALF_OF_2026,
    );

    expect(summary.departments[0].heavyRainEmergencies).toBe(1);
  });
});

describe("exact sums", () => {
  it("keeps the five decimals INDECI publishes for kilometres in 2003–2025", () => {
    const summary = summarizeEmergencies(
      [
        emergency({ roadKilometersAffected: 0.00025 }),
        emergency({ roadKilometersAffected: 0.00025 }),
        emergency({ roadKilometersDestroyed: 13.41896 }),
      ],
      FIRST_HALF_OF_2026,
    );

    expect(summary.departments[0].roadKilometersDamaged).toBe(13.41946);
  });
});

describe("summarizeDistricts", () => {
  it("gives the damage of each district, the most cropland damaged first", () => {
    const cusco = RECORDS.filter((record) => record.department === "Cusco");

    expect(summarizeDistricts(cusco)).toEqual([
      {
        districtUbigeo: "080101",
        province: "Cusco",
        district: "Cusco",
        emergencies: 1,
        heavyRainEmergencies: 1,
        affectedPeople: 40,
        homelessPeople: 10,
        cropHectaresDestroyed: 0.1,
        cropHectaresDamaged: 3.23,
        roadKilometersDamaged: 0.75,
      },
      {
        districtUbigeo: "080601",
        province: "Canchis",
        district: "Sicuani",
        emergencies: 1,
        heavyRainEmergencies: 0,
        affectedPeople: 0,
        homelessPeople: 0,
        cropHectaresDestroyed: 0,
        cropHectaresDamaged: 0.2,
        roadKilometersDamaged: 0,
      },
    ]);
  });

  it("adds up the emergencies of one district", () => {
    const piura = RECORDS.filter((record) => record.department === "Piura");

    expect(summarizeDistricts(piura)).toMatchObject([
      { districtUbigeo: "200101", emergencies: 2, cropHectaresDamaged: 1.5, homelessPeople: 5 },
    ]);
  });
});
