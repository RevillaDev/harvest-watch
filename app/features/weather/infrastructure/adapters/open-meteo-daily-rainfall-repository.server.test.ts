// @vitest-environment node
import { readFileSync } from "node:fs";

import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

import { InvalidSourcePayloadError } from "~/shared/infrastructure/errors/invalid-source-payload-error";
import { createFetchHttpClient } from "~/shared/infrastructure/http/fetch-http-client.server";

import { createOpenMeteoDailyRainfallRepository } from "./open-meteo-daily-rainfall-repository.server";

const ARCHIVE_URL = "https://archive-api.open-meteo.com/v1/archive";

const RECORDED_RESPONSE = readFileSync(
  new URL("../__fixtures__/open-meteo-era5-rainfall-2026-10-30-2026-12-13.json", import.meta.url),
  "utf-8",
);

const READ_ON = { year: 2026, month: 12, day: 14 };
const PERIOD = {
  from: { year: 2026, month: 10, day: 30 },
  until: { year: 2026, month: 12, day: 13 },
};

const server = setupServer();

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function serve(body: string) {
  const requestedUrls: URL[] = [];
  server.use(
    http.get(ARCHIVE_URL, ({ request }) => {
      requestedUrls.push(new URL(request.url));
      return new HttpResponse(body, { headers: { "Content-Type": "application/json" } });
    }),
  );
  return requestedUrls;
}

function fetchRecordedRainfall() {
  return createOpenMeteoDailyRainfallRepository({
    httpClient: createFetchHttpClient(),
    clock: { today: () => READ_ON },
  }).fetchDailyRainfall(PERIOD);
}

describe("createOpenMeteoDailyRainfallRepository", () => {
  it("asks ERA5 for the daily rain of the 25 department capitals in Lima time", async () => {
    const requestedUrls = serve(RECORDED_RESPONSE);

    await fetchRecordedRainfall();

    const parameters = requestedUrls[0].searchParams;
    expect(parameters.get("latitude")?.split(",")).toHaveLength(25);
    expect(parameters.get("latitude")?.split(",")[19]).toBe("-5.18192");
    expect(parameters.get("longitude")?.split(",")[19]).toBe("-80.65715");
    expect(parameters.get("start_date")).toBe("2026-10-30");
    expect(parameters.get("end_date")).toBe("2026-12-13");
    expect(parameters.get("daily")).toBe("precipitation_sum");
    expect(parameters.get("timezone")).toBe("America/Lima");
    expect(parameters.get("models")).toBe("era5");
  });

  it("reads the rain of each day per department, keeping the days without data as null", async () => {
    serve(RECORDED_RESPONSE);

    const { departments } = await fetchRecordedRainfall();

    expect(departments).toHaveLength(25);
    const piura = departments[19];
    expect(piura.departmentCode).toBe("20");
    expect(piura.days).toHaveLength(45);
    expect(piura.days.at(-8)).toEqual({
      date: { year: 2026, month: 12, day: 6 },
      precipitationMillimeters: 23.4,
    });
    expect(piura.days.at(-1)).toEqual({
      date: { year: 2026, month: 12, day: 13 },
      precipitationMillimeters: null,
    });
  });

  it("dates the data by the last day with a value and labels it as model data", async () => {
    serve(RECORDED_RESPONSE);

    const { provenance } = await fetchRecordedRainfall();

    expect(provenance).toEqual({
      source: "Open-Meteo, ERA5",
      observedAt: { year: 2026, month: 12, day: 7 },
      retrievedAt: READ_ON,
      kind: "model",
    });
  });

  it("rejects an answer that does not have one location per capital", async () => {
    serve(JSON.stringify(JSON.parse(RECORDED_RESPONSE).slice(0, 2)));

    await expect(fetchRecordedRainfall()).rejects.toThrow(InvalidSourcePayloadError);
  });
});
