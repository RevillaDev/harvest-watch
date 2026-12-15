// @vitest-environment node
import { readFileSync } from "node:fs";

import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

import { InvalidSourcePayloadError } from "~/shared/infrastructure/errors/invalid-source-payload-error";
import { createFetchHttpClient } from "~/shared/infrastructure/http/fetch-http-client.server";

import { createFrutidataLimaWholesalePriceRepository } from "./frutidata-lima-wholesale-price-repository.server";

const POTATO_URL = "https://frutidata.agromercado.gob.pe/api/public/cultivos/papa";

const RECORDED_RESPONSE = readFileSync(
  new URL("../__fixtures__/frutidata-papa-2026-12-14-trimmed.json", import.meta.url),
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
      POTATO_URL,
      () => new HttpResponse(body, { headers: { "Content-Type": "application/json" } }),
    ),
  );
}

function fetchDailyPotatoPrices() {
  return createFrutidataLimaWholesalePriceRepository({
    httpClient: createFetchHttpClient(),
    clock: { today: () => READ_ON },
  }).fetchDailyPrices("potato");
}

function withChartData(transform: (data: Record<string, unknown>[]) => Record<string, unknown>[]) {
  const payload = JSON.parse(RECORDED_RESPONSE);
  const [chart] = payload.graficosPorCategoria["1"];
  chart.data = transform(chart.data);
  return JSON.stringify(payload);
}

describe("createFrutidataLimaWholesalePriceRepository", () => {
  it("reads every variety's daily price per kg in the wholesale markets of Lima", async () => {
    serve(RECORDED_RESPONSE);

    const { varieties } = await fetchDailyPotatoPrices();

    expect(varieties.map((variety) => variety.varietyName)).toEqual([
      "Papa Amarilla",
      "Papa Blanca",
      "Papa Canchan",
      "Papa Color",
      "Papa Huamantanga",
      "Papa Huayro",
      "Papa Negra Andina",
      "Papa Peruanita",
      "Papa Unica",
      "Papa Yungay",
    ]);
    const canchan = varieties.find((variety) => variety.varietyName === "Papa Canchan");
    expect(canchan?.days).toHaveLength(19);
    expect(canchan?.days[0]).toEqual({
      date: { year: 2026, month: 1, day: 1 },
      pricePerKilogram: expect.any(Number),
    });
    expect(canchan?.days.slice(-4)).toEqual([
      { date: { year: 2026, month: 12, day: 11 }, pricePerKilogram: 5.95 },
      { date: { year: 2026, month: 12, day: 12 }, pricePerKilogram: 5.9 },
      { date: { year: 2026, month: 12, day: 13 }, pricePerKilogram: 5.9 },
      { date: { year: 2026, month: 12, day: 14 }, pricePerKilogram: 4.95 },
    ]);
  });

  it("drops a repeated date published out of its place in the series", async () => {
    serve(
      withChartData((data) => {
        const canchan = data.filter((point) => point.txt_nombre_serie === "Papa Canchan");
        return [
          ...canchan.slice(0, 7),
          ...canchan.filter((point) => point.txt_etiqueta_valor === "12/12/2026"),
        ];
      }),
    );

    const { varieties } = await fetchDailyPotatoPrices();

    expect(varieties[0].days.map(({ date }) => `${date.day}/${date.month}`)).toEqual([
      "1/1",
      "2/1",
      "3/1",
      "4/1",
      "5/1",
      "1/12",
      "12/12",
    ]);
    expect(varieties[0].days.at(-1)?.pricePerKilogram).toBe(5.9);
  });

  it("reads a date FrutiData numbers to tell it from a repeated one", async () => {
    serve(
      readFileSync(
        new URL("../__fixtures__/frutidata-papa-2026-12-15-numbered-date.json", import.meta.url),
        "utf-8",
      ),
    );

    const { varieties, provenance } = await fetchDailyPotatoPrices();

    expect(
      varieties[0].days.map(
        ({ date, pricePerKilogram }) => `${date.day}/${date.month} ${pricePerKilogram}`,
      ),
    ).toEqual([
      "11/2 1.41",
      "13/2 1.4",
      "11/12 5.95",
      "12/12 5.9",
      "13/12 5.9",
      "14/12 4.95",
      "15/12 4.93",
    ]);
    expect(provenance.observedAt).toEqual({ year: 2026, month: 12, day: 15 });
  });

  it("reads the lemon chart from the lemon page of FrutiData", async () => {
    server.use(
      http.get(
        "https://frutidata.agromercado.gob.pe/api/public/cultivos/limon",
        () =>
          new HttpResponse(
            readFileSync(
              new URL("../__fixtures__/frutidata-limon-2026-12-15-trimmed.json", import.meta.url),
              "utf-8",
            ),
            { headers: { "Content-Type": "application/json" } },
          ),
      ),
    );

    const { varieties, provenance } = await createFrutidataLimaWholesalePriceRepository({
      httpClient: createFetchHttpClient(),
      clock: { today: () => READ_ON },
    }).fetchDailyPrices("lemon");

    expect(varieties.map((variety) => variety.varietyName)).toEqual([
      "Limon Sutil (Bolsa)",
      "Limon Sutil (Cajón)",
    ]);
    expect(varieties[0].days.at(-1)).toEqual({
      date: { year: 2026, month: 12, day: 15 },
      pricePerKilogram: 1.42,
    });
    expect(provenance.observedAt).toEqual({ year: 2026, month: 12, day: 15 });
  });

  it("keeps a day without price as no data", async () => {
    serve(RECORDED_RESPONSE);

    const { varieties } = await fetchDailyPotatoPrices();

    const yellow = varieties.find((variety) => variety.varietyName === "Papa Amarilla");
    expect(yellow?.days.at(-1)).toEqual({
      date: { year: 2026, month: 12, day: 14 },
      pricePerKilogram: null,
    });
  });

  it("dates the prices by the last day with a price, as official data", async () => {
    serve(RECORDED_RESPONSE);

    const { provenance } = await fetchDailyPotatoPrices();

    expect(provenance).toEqual({
      source: "MIDAGRI, FrutiData (con datos de SISAP)",
      observedAt: { year: 2026, month: 12, day: 14 },
      retrievedAt: READ_ON,
      kind: "official",
    });
  });

  it.each([
    ["an answer that is not JSON", "<html>Mantenimiento</html>"],
    [
      "a chart that is not the Lima wholesale price per kg",
      RECORDED_RESPONSE.replace("mercados mayoristas de Lima Metropolitana", "chacra"),
    ],
    [
      "a date in an unknown format",
      withChartData((data) => [{ ...data[0], txt_etiqueta_valor: "2026-01-01" }, ...data.slice(1)]),
    ],
    [
      "a price that is not a number",
      withChartData((data) => [{ ...data[0], can_valor: "dos soles" }, ...data.slice(1)]),
    ],
    ["a chart without prices", withChartData(() => [])],
  ])("fails loudly on %s", async (_case, body) => {
    serve(body);

    await expect(fetchDailyPotatoPrices()).rejects.toThrow(InvalidSourcePayloadError);
  });
});
