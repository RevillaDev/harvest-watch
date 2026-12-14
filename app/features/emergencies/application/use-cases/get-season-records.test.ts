import { describe, expect, it } from "vitest";

import type { CoenSeasonReport } from "../../domain/entities/coen-season-report";
import type { RiverAlert } from "../../domain/entities/river-alert";
import { makeGetCurrentSeasonEmergencies } from "./get-current-season-emergencies";
import { makeGetRiverAlerts } from "./get-river-alerts";

function report(overrides: Partial<CoenSeasonReport>): CoenSeasonReport {
  return {
    reportName: "Reporte N.° 2",
    publishedOn: { year: 2026, month: 12, day: 13 },
    seasonStartedOn: { year: 2026, month: 9, day: 1 },
    emergencies: 812,
    affectedPeople: 45210,
    homelessPeople: 3120,
    deaths: 14,
    cropHectaresAffected: 9020.5,
    cropHectaresLost: 1210,
    documentUrl: "https://example.gob.pe/reporte-2.pdf",
    transcribedOn: { year: 2026, month: 12, day: 14 },
    ...overrides,
  };
}

function alert(overrides: Partial<RiverAlert>): RiverAlert {
  return {
    riverName: "Piura",
    stationName: "Puente Sánchez Cerro",
    departmentCode: "20",
    alertLevel: "orange",
    levelMeters: null,
    flowCubicMetersPerSecond: 1450,
    observedOn: { year: 2026, month: 12, day: 14 },
    documentUrl: "https://example.gob.pe/phisis",
    transcribedOn: { year: 2026, month: 12, day: 14 },
    ...overrides,
  };
}

const failing = async () => {
  throw new Error("invalid");
};

describe("getCurrentSeasonEmergencies", () => {
  it("gives the latest COEN report, as official data", async () => {
    const getCurrentSeasonEmergencies = makeGetCurrentSeasonEmergencies({
      coenSeasonReportRepository: {
        fetchSeasonReports: async () => [
          report({}),
          report({ reportName: "Reporte N.° 1", publishedOn: { year: 2026, month: 12, day: 1 } }),
        ],
      },
    });

    const result = await getCurrentSeasonEmergencies();

    if (result.status !== "available") throw new Error("expected a report");
    expect(result.data.report.reportName).toBe("Reporte N.° 2");
    expect(result.data.provenance).toEqual({
      source: "COEN, Reporte N.° 2",
      observedAt: { year: 2026, month: 12, day: 13 },
      retrievedAt: { year: 2026, month: 12, day: 14 },
      kind: "official",
    });
  });

  it("says nothing was recorded, and is unavailable on a bad record", async () => {
    const empty = makeGetCurrentSeasonEmergencies({
      coenSeasonReportRepository: { fetchSeasonReports: async () => [] },
    });
    const broken = makeGetCurrentSeasonEmergencies({
      coenSeasonReportRepository: { fetchSeasonReports: failing },
    });

    expect(await empty()).toEqual({ status: "not-recorded" });
    expect(await broken()).toEqual({ status: "unavailable" });
  });
});

describe("getRiverAlerts", () => {
  it("gives the alerts of the latest day, red first", async () => {
    const getRiverAlerts = makeGetRiverAlerts({
      riverAlertRepository: {
        fetchRiverAlerts: async () => [
          alert({ observedOn: { year: 2026, month: 12, day: 10 }, riverName: "Chira" }),
          alert({ riverName: "Tumbes", departmentCode: "24", alertLevel: "yellow" }),
          alert({}),
          alert({ riverName: "Rímac", departmentCode: "15", alertLevel: "red" }),
        ],
      },
    });

    const result = await getRiverAlerts();

    if (result.status !== "available") throw new Error("expected alerts");
    expect(result.data.alerts.map((shown) => [shown.riverName, shown.alertLevel])).toEqual([
      ["Rímac", "red"],
      ["Piura", "orange"],
      ["Tumbes", "yellow"],
    ]);
    expect(result.data.provenance).toEqual({
      source: "SENAMHI, Phisis",
      observedAt: { year: 2026, month: 12, day: 14 },
      retrievedAt: { year: 2026, month: 12, day: 14 },
      kind: "official",
    });
  });

  it("says nothing was recorded, and is unavailable on a bad record", async () => {
    expect(
      await makeGetRiverAlerts({ riverAlertRepository: { fetchRiverAlerts: async () => [] } })(),
    ).toEqual({ status: "not-recorded" });
    expect(
      await makeGetRiverAlerts({ riverAlertRepository: { fetchRiverAlerts: failing } })(),
    ).toEqual({ status: "unavailable" });
  });
});
