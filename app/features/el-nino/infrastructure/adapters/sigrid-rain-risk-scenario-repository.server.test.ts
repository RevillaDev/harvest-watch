// @vitest-environment node
import { readFileSync } from "node:fs";

import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

import { parseCalendarDate } from "~/shared/domain/value-objects/calendar-date";
import { InvalidSourcePayloadError } from "~/shared/infrastructure/errors/invalid-source-payload-error";
import { createFetchHttpClient } from "~/shared/infrastructure/http/fetch-http-client.server";

import {
  createSigridRainRiskScenarioRepository,
  SIGRID_RAIN_RISK_SCENARIOS_URL,
} from "./sigrid-rain-risk-scenario-repository.server";

const RECORDED_SCENARIOS_FILE = readFileSync(
  new URL("../__fixtures__/sigrid-escenario-aviso-data-lluvia.json", import.meta.url),
  "utf8",
);

const READ_ON = parseCalendarDate("2026-12-13");

const server = setupServer();

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function serveScenarios(body: string) {
  server.use(http.get(SIGRID_RAIN_RISK_SCENARIOS_URL, () => HttpResponse.text(body)));
}

function serveRows(rows: unknown[]) {
  serveScenarios(JSON.stringify({ draw: 0, recordsTotal: rows.length, data: rows }));
}

function createRepository() {
  return createSigridRainRiskScenarioRepository({
    httpClient: createFetchHttpClient(),
    clock: { today: () => READ_ON },
  });
}

const VALID_ROW = {
  id: "1159",
  inicio_vigencia: "2026-12-12 00:00:57",
  fin_vigencia: "2026-12-14 23:59:57",
  ambito: "COSTA CENTRO Y SUR",
  id_documento: "23794",
  fuente: "511",
};

describe("SIGRID rain risk scenario repository", () => {
  it("reads every valid scenario of the recorded file", async () => {
    serveScenarios(RECORDED_SCENARIOS_FILE);

    const { scenarios } = await createRepository().fetchScenarios();

    expect(scenarios).toHaveLength(861);
    expect(scenarios.find((scenario) => scenario.id === "1158")).toEqual({
      id: "1158",
      scope: "COSTA NORTE Y SIERRA NORTE Y CENTRO",
      validFrom: parseCalendarDate("2026-12-12"),
      validUntil: parseCalendarDate("2026-12-14"),
      documentUrl: "https://sigrid.cenepred.gob.pe/sigridv3/documento/23793/descargar",
    });
  });

  it("dates the data by the latest start of validity and by the day it was read", async () => {
    serveScenarios(RECORDED_SCENARIOS_FILE);

    const { provenance } = await createRepository().fetchScenarios();

    expect(provenance).toEqual({
      source: "CENEPRED, SIGRID",
      observedAt: parseCalendarDate("2026-12-15"),
      retrievedAt: READ_ON,
      kind: "official",
    });
  });

  it("skips the recorded rows whose validity is impossible", async () => {
    serveScenarios(RECORDED_SCENARIOS_FILE);

    const { scenarios } = await createRepository().fetchScenarios();
    const ids = scenarios.map((scenario) => scenario.id);

    expect(ids).not.toContain("74");
    expect(ids).not.toContain("960");
  });

  it("tidies the spaces and letter case of the zone name", async () => {
    serveRows([{ ...VALID_ROW, ambito: " costa  y sierra norte " }]);

    const { scenarios } = await createRepository().fetchScenarios();

    expect(scenarios[0]?.scope).toBe("COSTA Y SIERRA NORTE");
  });

  it.each([
    ["text that is not JSON", "<html>Mantenimiento</html>"],
    ["JSON without the list of scenarios", JSON.stringify({ draw: 0 })],
    ["a list where no scenario is valid", JSON.stringify({ data: [{ id: "1" }] })],
  ])("rejects %s", async (_problem, body) => {
    serveScenarios(body);

    await expect(createRepository().fetchScenarios()).rejects.toBeInstanceOf(
      InvalidSourcePayloadError,
    );
  });
});
