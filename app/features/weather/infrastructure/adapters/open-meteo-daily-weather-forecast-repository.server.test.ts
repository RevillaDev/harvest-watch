// @vitest-environment node
import { readFileSync } from "node:fs";

import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

import { InvalidSourcePayloadError } from "~/shared/infrastructure/errors/invalid-source-payload-error";
import { createFetchHttpClient } from "~/shared/infrastructure/http/fetch-http-client.server";

import { createOpenMeteoDailyWeatherForecastRepository } from "./open-meteo-daily-weather-forecast-repository.server";

const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

const RECORDED_RESPONSE = readFileSync(
  new URL("../__fixtures__/open-meteo-forecast-2026-12-14.json", import.meta.url),
  "utf-8",
);

const READ_ON = { year: 2026, month: 12, day: 14 };

const server = setupServer();

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function serve(body: string) {
  const requestedUrls: URL[] = [];
  server.use(
    http.get(FORECAST_URL, ({ request }) => {
      requestedUrls.push(new URL(request.url));
      return new HttpResponse(body, { headers: { "Content-Type": "application/json" } });
    }),
  );
  return requestedUrls;
}

function fetchRecordedForecast() {
  return createOpenMeteoDailyWeatherForecastRepository({
    httpClient: createFetchHttpClient(),
    clock: { today: () => READ_ON },
  }).fetchDailyForecast({ days: 7 });
}

describe("createOpenMeteoDailyWeatherForecastRepository", () => {
  it("asks for rain, its probability and the temperatures of the next days", async () => {
    const requestedUrls = serve(RECORDED_RESPONSE);

    await fetchRecordedForecast();

    const parameters = requestedUrls[0].searchParams;
    expect(parameters.get("latitude")?.split(",")).toHaveLength(25);
    expect(parameters.get("daily")).toBe(
      "precipitation_sum,precipitation_probability_max,temperature_2m_max,temperature_2m_min",
    );
    expect(parameters.get("forecast_days")).toBe("7");
    expect(parameters.get("timezone")).toBe("America/Lima");
  });

  it("reads each day of the forecast per department capital", async () => {
    serve(RECORDED_RESPONSE);

    const { departments, provenance } = await fetchRecordedForecast();

    expect(departments).toHaveLength(25);
    const piura = departments[19];
    expect(piura.departmentCode).toBe("20");
    expect(piura.days).toHaveLength(7);
    expect(piura.days[0].date).toEqual({ year: 2026, month: 12, day: 14 });
    expect(piura.days[1]).toEqual({
      date: { year: 2026, month: 12, day: 15 },
      precipitationMillimeters: 34.3,
      precipitationProbabilityPercentage: 96,
      minimumTemperatureCelsius: 24.8,
      maximumTemperatureCelsius: 32.5,
    });
    expect(provenance).toEqual({
      source: "Open-Meteo",
      observedAt: READ_ON,
      retrievedAt: READ_ON,
      kind: "model",
    });
  });

  it("rejects an answer that is not the expected forecast", async () => {
    serve('{"error":true,"reason":"Parameter forecast_days must be between 0 and 16"}');

    await expect(fetchRecordedForecast()).rejects.toThrow(InvalidSourcePayloadError);
  });
});
