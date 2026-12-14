// @vitest-environment node
import { describe, expect, it } from "vitest";

import { InvalidSourcePayloadError } from "~/shared/infrastructure/errors/invalid-source-payload-error";

import { createRecordedCoenSeasonReportRepository } from "./recorded-coen-season-report-repository.server";
import { createRecordedRiverAlertRepository } from "./recorded-river-alert-repository.server";

const REPORT = {
  reportName: "Reporte complementario N.° 1234",
  publishedOn: "2026-12-13",
  seasonStartedOn: "2026-09-01",
  emergencies: 812,
  affectedPeople: 45210,
  homelessPeople: 3120,
  deaths: 14,
  cropHectaresAffected: 9020.5,
  cropHectaresLost: 1210,
  documentUrl: "https://example.gob.pe/reporte.pdf",
  transcribedOn: "2026-12-14",
};

const ALERT = {
  riverName: "Piura",
  stationName: "Puente Sánchez Cerro",
  departmentCode: "20",
  alertLevel: "red",
  levelMeters: null,
  flowCubicMetersPerSecond: 1450,
  observedOn: "2026-12-14",
  documentUrl: "https://example.gob.pe/phisis",
  transcribedOn: "2026-12-14",
};

describe("createRecordedCoenSeasonReportRepository", () => {
  it("reads the transcribed COEN reports, and the empty record", async () => {
    const recorded = createRecordedCoenSeasonReportRepository({ record: { reports: [REPORT] } });
    const empty = createRecordedCoenSeasonReportRepository({ record: { reports: [] } });

    expect(await recorded.fetchSeasonReports()).toEqual([
      {
        ...REPORT,
        publishedOn: { year: 2026, month: 12, day: 13 },
        seasonStartedOn: { year: 2026, month: 9, day: 1 },
        transcribedOn: { year: 2026, month: 12, day: 14 },
      },
    ]);
    expect(await empty.fetchSeasonReports()).toEqual([]);
  });

  it("rejects a negative count", async () => {
    const repository = createRecordedCoenSeasonReportRepository({
      record: { reports: [{ ...REPORT, deaths: -1 }] },
    });

    await expect(repository.fetchSeasonReports()).rejects.toThrow(InvalidSourcePayloadError);
  });
});

describe("createRecordedRiverAlertRepository", () => {
  it("reads the transcribed river alerts, and the empty record", async () => {
    const recorded = createRecordedRiverAlertRepository({ record: { alerts: [ALERT] } });
    const empty = createRecordedRiverAlertRepository({ record: { alerts: [] } });

    expect(await recorded.fetchRiverAlerts()).toEqual([
      {
        ...ALERT,
        observedOn: { year: 2026, month: 12, day: 14 },
        transcribedOn: { year: 2026, month: 12, day: 14 },
      },
    ]);
    expect(await empty.fetchRiverAlerts()).toEqual([]);
  });

  it("rejects an alert level SENAMHI does not use", async () => {
    const repository = createRecordedRiverAlertRepository({
      record: { alerts: [{ ...ALERT, alertLevel: "green" }] },
    });

    await expect(repository.fetchRiverAlerts()).rejects.toThrow(InvalidSourcePayloadError);
  });
});
