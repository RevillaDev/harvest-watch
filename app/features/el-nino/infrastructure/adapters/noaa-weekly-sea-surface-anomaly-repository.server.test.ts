// @vitest-environment node
import { readFileSync } from "node:fs";

import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

import { parseCalendarDate } from "~/shared/domain/value-objects/calendar-date";
import { InvalidSourcePayloadError } from "~/shared/infrastructure/errors/invalid-source-payload-error";
import { createFetchHttpClient } from "~/shared/infrastructure/http/fetch-http-client.server";
import { HttpRequestError } from "~/shared/infrastructure/http/http-client";

import {
  createNoaaWeeklySeaSurfaceAnomalyRepository,
  NOAA_WEEKLY_SEA_SURFACE_TEMPERATURE_URL,
} from "./noaa-weekly-sea-surface-anomaly-repository.server";

const RECORDED_WEEKLY_FILE = readFileSync(
  new URL("../__fixtures__/wksst9120.for", import.meta.url),
  "utf8",
);
const HEADER_LINES = RECORDED_WEEKLY_FILE.split("\n").slice(0, 4).join("\n");

const READ_ON = parseCalendarDate("2026-12-13");

const server = setupServer();

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function serveWeeklyFile(body: string) {
  server.use(http.get(NOAA_WEEKLY_SEA_SURFACE_TEMPERATURE_URL, () => HttpResponse.text(body)));
}

function createRepository() {
  return createNoaaWeeklySeaSurfaceAnomalyRepository({
    httpClient: createFetchHttpClient(),
    clock: { today: () => READ_ON },
  });
}

describe("NOAA weekly sea surface anomaly repository", () => {
  it("reads Niño 1+2 and Niño 3.4 for every week of the recorded file", async () => {
    serveWeeklyFile(RECORDED_WEEKLY_FILE);

    const { readings } = await createRepository().fetchWeeklyAnomalies();

    expect(readings).toHaveLength(2 * 2362);
    expect(readings).toContainEqual({
      region: "nino-1-2",
      weekCenter: parseCalendarDate("2026-12-02"),
      temperatureCelsius: 28.7,
      anomalyCelsius: 6.4,
    });
    expect(readings).toContainEqual({
      region: "nino-3-4",
      weekCenter: parseCalendarDate("2026-12-02"),
      temperatureCelsius: 30.2,
      anomalyCelsius: 3.5,
    });
  });

  it("separates a negative anomaly written right after the temperature", async () => {
    serveWeeklyFile(RECORDED_WEEKLY_FILE);

    const { readings } = await createRepository().fetchWeeklyAnomalies();

    expect(readings[0]).toEqual({
      region: "nino-1-2",
      weekCenter: parseCalendarDate("1981-09-02"),
      temperatureCelsius: 20.6,
      anomalyCelsius: -0.1,
    });
  });

  it("dates the data by its latest week and by the day it was read, as official NOAA CPC data", async () => {
    serveWeeklyFile(RECORDED_WEEKLY_FILE);

    const { provenance } = await createRepository().fetchWeeklyAnomalies();

    expect(provenance).toEqual({
      source: "NOAA CPC",
      observedAt: parseCalendarDate("2026-12-02"),
      retrievedAt: READ_ON,
      kind: "official",
    });
  });

  it("rejects the file when a week cannot be read", async () => {
    serveWeeklyFile(
      `${HEADER_LINES}\n 09DEC2026     28.9 n/a     30.1 5.0     30.3 3.6     29.9 1.4\n`,
    );

    await expect(createRepository().fetchWeeklyAnomalies()).rejects.toMatchObject({
      name: InvalidSourcePayloadError.name,
      source: "NOAA CPC",
    });
  });

  it("rejects a file without weeks", async () => {
    serveWeeklyFile(`${HEADER_LINES}\n`);

    await expect(createRepository().fetchWeeklyAnomalies()).rejects.toBeInstanceOf(
      InvalidSourcePayloadError,
    );
  });

  it("passes on the error when NOAA does not answer", async () => {
    server.use(
      http.get(
        NOAA_WEEKLY_SEA_SURFACE_TEMPERATURE_URL,
        () => new HttpResponse(null, { status: 503 }),
      ),
    );

    await expect(createRepository().fetchWeeklyAnomalies()).rejects.toBeInstanceOf(
      HttpRequestError,
    );
  });
});
