import { describe, expect, it } from "vitest";

import type { EmergencyRecord } from "../entities/emergency-record";
import { summarizeEmergencies } from "./summarize-emergencies";

function emergency(overrides: Partial<EmergencyRecord>): EmergencyRecord {
  return {
    occurredOn: { year: 2026, month: 1, day: 15 },
    department: "Amazonas",
    hazard: "Lluvias intensas",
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
    department: "Cusco",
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
    department: "Cusco",
    hazard: "Granizadas",
    cropHectaresAffected: 0.2,
  }),
  emergency({
    occurredOn: { year: 2026, month: 3, day: 30 },
    department: "Piura",
    hazard: "Incendios urbanos",
    deaths: 2,
    homelessPeople: 5,
    affectedPeople: 7,
  }),
  emergency({
    occurredOn: { year: 2026, month: 6, day: 30 },
    department: "Piura",
    cropHectaresDestroyed: 1.5,
  }),
];

describe("summarizeEmergencies", () => {
  it("gives the first and last day the records cover", () => {
    expect(summarizeEmergencies(RECORDS).period).toEqual({
      from: { year: 2026, month: 1, day: 1 },
      until: { year: 2026, month: 6, day: 30 },
    });
  });

  it("adds up the national totals", () => {
    expect(summarizeEmergencies(RECORDS).totals).toEqual({
      emergencies: 4,
      cropHectaresDamaged: 4.93,
      homelessPeople: 15,
      deaths: 3,
    });
  });

  it("counts the emergencies of each month in order, with no gap", () => {
    expect(summarizeEmergencies(RECORDS).monthly).toEqual([
      { month: { year: 2026, month: 1 }, emergencies: 1 },
      { month: { year: 2026, month: 2 }, emergencies: 0 },
      { month: { year: 2026, month: 3 }, emergencies: 2 },
      { month: { year: 2026, month: 4 }, emergencies: 0 },
      { month: { year: 2026, month: 5 }, emergencies: 0 },
      { month: { year: 2026, month: 6 }, emergencies: 1 },
    ]);
  });

  it("ranks the hazards by number of emergencies, then by name", () => {
    expect(summarizeEmergencies(RECORDS).hazards).toEqual([
      { hazard: "Lluvias intensas", emergencies: 2 },
      { hazard: "Granizadas", emergencies: 1 },
      { hazard: "Incendios urbanos", emergencies: 1 },
    ]);
  });

  it("gives the damage of each department, the most cropland damaged first", () => {
    expect(summarizeEmergencies(RECORDS).departments).toEqual([
      {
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
    const summary = summarizeEmergencies([
      emergency({ roadKilometersAffected: 1.066 }),
      emergency({ roadKilometersAffected: 1.066 }),
    ]);

    expect(summary.departments[0].roadKilometersDamaged).toBe(2.132);
  });

  it("has no period and no months without records", () => {
    const summary = summarizeEmergencies([]);

    expect(summary.period).toBeNull();
    expect(summary.monthly).toEqual([]);
    expect(summary.totals.emergencies).toBe(0);
  });
});
