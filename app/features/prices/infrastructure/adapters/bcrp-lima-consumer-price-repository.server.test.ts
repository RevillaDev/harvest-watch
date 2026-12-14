// @vitest-environment node
import { readFileSync } from "node:fs";

import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

import { InvalidSourcePayloadError } from "~/shared/infrastructure/errors/invalid-source-payload-error";
import { createFetchHttpClient } from "~/shared/infrastructure/http/fetch-http-client.server";

import { createBcrpLimaConsumerPriceRepository } from "./bcrp-lima-consumer-price-repository.server";

const SERIES_URL =
  "https://estadisticas.bcrp.gob.pe/estadisticas/series/api/PN01273PM-PN39445PM/json/2025-10/2026-12";

const RECORDED_RESPONSE = readFileSync(
  new URL("../__fixtures__/bcrp-lima-cpi-2025-10-2026-12.json", import.meta.url),
  "utf-8",
);

const READ_ON = { year: 2026, month: 12, day: 14 };

const server = setupServer();

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function serve(body: string) {
  server.use(
    http.get(
      SERIES_URL,
      () => new HttpResponse(body, { headers: { "Content-Type": "text/html; charset=UTF-8" } }),
    ),
  );
}

function fetchRecordedMonths() {
  return createBcrpLimaConsumerPriceRepository({
    httpClient: createFetchHttpClient(),
    clock: { today: () => READ_ON },
  }).fetchMonthlyConsumerPrices({
    from: { year: 2025, month: 10 },
    until: { year: 2026, month: 12 },
  });
}

describe("createBcrpLimaConsumerPriceRepository", () => {
  it("reads the 12-month inflation and the food and beverages index of each month", async () => {
    serve(RECORDED_RESPONSE);

    const { months } = await fetchRecordedMonths();

    expect(months).toHaveLength(14);
    expect(months.at(-1)).toEqual({
      month: { year: 2026, month: 11 },
      twelveMonthInflationPercentage: 6.27143253602757,
      foodAndBeveragesIndex: 130.967200740796,
    });
    expect(months[0].month).toEqual({ year: 2025, month: 10 });
  });

  it("dates the data by the end of its last month and names the BCRP as an official source", async () => {
    serve(RECORDED_RESPONSE);

    expect((await fetchRecordedMonths()).provenance).toEqual({
      source: "BCRP, BCRPData",
      observedAt: { year: 2026, month: 11, day: 30 },
      retrievedAt: READ_ON,
      kind: "official",
    });
  });

  it("reads a value the BCRP has not published yet as missing", async () => {
    serve(RECORDED_RESPONSE.replace('"130.967200740796"', '"n.d."'));

    const { months } = await fetchRecordedMonths();

    expect(months.at(-1)?.foodAndBeveragesIndex).toBeNull();
  });

  it("rejects a response whose series come in another order", async () => {
    serve(
      RECORDED_RESPONSE.replace(
        '(var% 12 meses) - IPC"',
        '(índice Dic.2021 = 100) - IPC Alimentos y Bebidas"',
      ),
    );

    await expect(fetchRecordedMonths()).rejects.toThrow(InvalidSourcePayloadError);
  });

  it("rejects a month name it cannot read", async () => {
    serve(RECORDED_RESPONSE.replace('"Nov.2026"', '"Noviembre 2026"'));

    await expect(fetchRecordedMonths()).rejects.toThrow(InvalidSourcePayloadError);
  });
});
