// @vitest-environment node
import { readFileSync } from "node:fs";

import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

import { parseCalendarDate } from "~/shared/domain/value-objects/calendar-date";
import { InvalidSourcePayloadError } from "~/shared/infrastructure/errors/invalid-source-payload-error";
import { createFetchHttpClient } from "~/shared/infrastructure/http/fetch-http-client.server";

import {
  createNoaaOceanicNinoIndexRepository,
  NOAA_OCEANIC_NINO_INDEX_URL,
} from "./noaa-oceanic-nino-index-repository.server";

const RECORDED_ONI_FILE = readFileSync(
  new URL("../__fixtures__/oni.ascii.txt", import.meta.url),
  "utf8",
);
const RECORDED_LINES = RECORDED_ONI_FILE.split("\n");

const READ_ON = parseCalendarDate("2026-12-13");

const server = setupServer();

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function serveOniFile(body: string) {
  server.use(http.get(NOAA_OCEANIC_NINO_INDEX_URL, () => HttpResponse.text(body)));
}

function createRepository() {
  return createNoaaOceanicNinoIndexRepository({
    httpClient: createFetchHttpClient(),
    clock: { today: () => READ_ON },
  });
}

describe("NOAA Oceanic Niño Index repository", () => {
  it("reads every season of the recorded file in order", async () => {
    serveOniFile(RECORDED_ONI_FILE);

    const { seasons } = await createRepository().fetchSeasons();

    expect(seasons).toHaveLength(922);
    expect(seasons[0]).toEqual({ season: "DJF", year: 1950, anomalyCelsius: -1.32 });
    expect(seasons.at(-1)).toEqual({ season: "SON", year: 2026, anomalyCelsius: 2.73 });
  });

  it("dates the data by the last day of its latest season and by the day it was read", async () => {
    serveOniFile(RECORDED_ONI_FILE);

    const { provenance } = await createRepository().fetchSeasons();

    expect(provenance).toEqual({
      source: "NOAA CPC",
      observedAt: parseCalendarDate("2026-11-30"),
      retrievedAt: READ_ON,
      kind: "official",
    });
  });

  it("dates a November–January season by the end of January of the next year", async () => {
    const linesUpToNovemberJanuary2025 = RECORDED_LINES.slice(
      0,
      RECORDED_LINES.findIndex((line) => line.includes("NDJ 2025")) + 1,
    );
    serveOniFile(linesUpToNovemberJanuary2025.join("\n"));

    const { provenance } = await createRepository().fetchSeasons();

    expect(provenance.observedAt).toEqual(parseCalendarDate("2026-01-31"));
  });

  it("rejects the file when a season code is unknown", async () => {
    serveOniFile(`${RECORDED_LINES[0]}\n  XYZ 2026  29.44   2.73\n`);

    await expect(createRepository().fetchSeasons()).rejects.toMatchObject({
      name: InvalidSourcePayloadError.name,
      source: "NOAA CPC",
    });
  });
});
