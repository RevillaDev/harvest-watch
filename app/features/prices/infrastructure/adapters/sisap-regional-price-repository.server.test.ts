// @vitest-environment node
import { readFileSync } from "node:fs";

import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

import { InvalidSourcePayloadError } from "~/shared/infrastructure/errors/invalid-source-payload-error";
import { createFetchHttpClient } from "~/shared/infrastructure/http/fetch-http-client.server";

import type { MonthlyPriceQuery } from "../../domain/ports/regional-price-repository";
import {
  createSisapRegionalPriceRepository,
  SISAP_MONTHLY_REPORT_URL,
} from "./sisap-regional-price-repository.server";

function readFixture(name: string): Uint8Array {
  return readFileSync(new URL(`../__fixtures__/${name}`, import.meta.url));
}

const JUNIN_OCTOBER_TO_DECEMBER = readFixture("sisap-junin-2026-10-12.html");
const JUNIN_LEMON_ACROSS_YEARS = readFixture("sisap-junin-limon-2025-11-2026-01.html");
const NO_DATA = readFixture("sisap-no-data.html");

const TODAY = { year: 2026, month: 12, day: 13 };

const JUNIN_QUERY: MonthlyPriceQuery = {
  regionCode: "120000",
  productCodes: ["0104", "0401", "0611", "0212", "0228", "0629"],
  months: [
    { year: 2026, month: 10 },
    { year: 2026, month: 11 },
    { year: 2026, month: 12 },
  ],
  today: TODAY,
};

const server = setupServer();

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function serveReport(body: Uint8Array | string, onRequest?: (url: URL) => void) {
  server.use(
    http.get(SISAP_MONTHLY_REPORT_URL, ({ request }) => {
      onRequest?.(new URL(request.url));
      return new HttpResponse(body, {
        headers: { "Content-Type": "text/html; charset=iso-8859-1" },
      });
    }),
  );
}

function createRepository() {
  return createSisapRegionalPriceRepository({ httpClient: createFetchHttpClient() });
}

describe("SISAP regional price repository", () => {
  it("asks for the monthly wholesale and retail averages of the region, foods and months", async () => {
    let requestedUrl: URL | undefined;
    serveReport(JUNIN_OCTOBER_TO_DECEMBER, (url) => {
      requestedUrl = url;
    });

    await createRepository().fetchMonthlyPrices(JUNIN_QUERY);

    const parameters = requestedUrl?.searchParams;
    expect(parameters?.get("region")).toBe("120000");
    expect(parameters?.getAll("variables[]")).toEqual(["may_precio_prom", "min_precio_prom"]);
    expect(parameters?.get("fecha")).toBe("13/12/2026");
    expect(parameters?.getAll("anios[]")).toEqual(["2026"]);
    expect(parameters?.getAll("meses[]")).toEqual(["10", "11", "12"]);
    expect(parameters?.getAll("productos[]")).toEqual(JUNIN_QUERY.productCodes);
    expect(parameters?.get("periodicidad")).toBe("mensual");
    expect(parameters?.get("__ajax_carga_final")).toBe("consulta");
    expect(parameters?.get("ajax")).toBe("true");
  });

  it("reads each variety and market level of the recorded report", async () => {
    serveReport(JUNIN_OCTOBER_TO_DECEMBER);

    const { varieties } = await createRepository().fetchMonthlyPrices(JUNIN_QUERY);

    expect(varieties).toHaveLength(28);
    expect(
      varieties.find(
        (variety) => variety.varietyCode === "010411" && variety.marketLevel === "wholesale",
      ),
    ).toEqual({
      varietyCode: "010411",
      varietyName: "Papa canchan",
      marketLevel: "wholesale",
      unit: { name: "Kilogramo", kilograms: 1 },
      monthlyPrices: [
        { month: { year: 2026, month: 10 }, price: 1.17 },
        { month: { year: 2026, month: 11 }, price: 1.51 },
        { month: { year: 2026, month: 12 }, price: 3.1 },
      ],
    });
  });

  it("keeps the unit SISAP publishes, with its kilograms", async () => {
    serveReport(JUNIN_OCTOBER_TO_DECEMBER);

    const { varieties } = await createRepository().fetchMonthlyPrices(JUNIN_QUERY);
    const riceExtra = varieties.filter((variety) => variety.varietyCode === "040103");

    expect(riceExtra.map((variety) => [variety.marketLevel, variety.unit])).toEqual([
      ["retail", { name: "Kilogramo", kilograms: 1 }],
      ["wholesale", { name: "Saco", kilograms: 50 }],
    ]);
    expect(riceExtra[1]?.monthlyPrices.map((monthlyPrice) => monthlyPrice.price)).toEqual([
      184.1, 184.67, 185.22,
    ]);
  });

  it("prefers the kilogram and otherwise the first unit, keeping empty months as no data", async () => {
    serveReport(JUNIN_OCTOBER_TO_DECEMBER);

    const { varieties } = await createRepository().fetchMonthlyPrices(JUNIN_QUERY);
    const islaWholesale = varieties.find(
      (variety) => variety.varietyCode === "062904" && variety.marketLevel === "wholesale",
    );

    expect(islaWholesale?.unit).toEqual({ name: "Cajon", kilograms: 14 });
    expect(islaWholesale?.monthlyPrices.map((monthlyPrice) => monthlyPrice.price)).toEqual([
      28,
      null,
      28,
    ]);
  });

  it("reads the year of each row when the months cross into a new year", async () => {
    serveReport(JUNIN_LEMON_ACROSS_YEARS);

    const { varieties } = await createRepository().fetchMonthlyPrices({
      ...JUNIN_QUERY,
      productCodes: ["0611"],
      months: [
        { year: 2025, month: 11 },
        { year: 2025, month: 12 },
        { year: 2026, month: 1 },
      ],
    });

    expect(varieties).toEqual([
      {
        varietyCode: "061101",
        varietyName: "Limon sutil bolsa",
        marketLevel: "wholesale",
        unit: { name: "Kilogramo", kilograms: 1 },
        monthlyPrices: [
          { month: { year: 2025, month: 11 }, price: 3.58 },
          { month: { year: 2025, month: 12 }, price: 2.58 },
          { month: { year: 2026, month: 1 }, price: 2.42 },
        ],
      },
    ]);
  });

  it("decodes the names of varieties and units", async () => {
    serveReport(
      "<table><tr class=encabezado><td>C&oacute;digo</td><td>Producto / Unidad de medida</td><td>Equivalencia (kg./lt)</td><td>A&ntilde;o</td><td>Precios</td><td>Anual</td><td>Dic</td></tr>" +
        "<tr class=contenido><td><b>061101 </b></td><td colspan=8><b>Lim&oacute;n sutil</td></tr>" +
        "<tr class=contenido><td></td><td>Kilogramo</td><td class=numero>1.00</td><td colspan=6></td></tr>" +
        "<tr class=contenido><td></td><td></td><td></td><td class=numero>2026 </td><td>Min. prom.</td><td class=numero>4.50</td><td class=numero>4.63</td></tr></table>",
    );

    const { varieties } = await createRepository().fetchMonthlyPrices({
      ...JUNIN_QUERY,
      months: [{ year: 2026, month: 12 }],
    });

    expect(varieties[0]?.varietyName).toBe("Limón sutil");
  });

  it("dates the report by the day it was asked for", async () => {
    serveReport(JUNIN_OCTOBER_TO_DECEMBER);

    const { provenance } = await createRepository().fetchMonthlyPrices(JUNIN_QUERY);

    expect(provenance).toEqual({
      source: "MIDAGRI, SISAP",
      observedAt: TODAY,
      retrievedAt: TODAY,
      kind: "official",
    });
  });

  it("returns no varieties when SISAP answers its no-data message", async () => {
    serveReport(NO_DATA);

    const { varieties } = await createRepository().fetchMonthlyPrices(JUNIN_QUERY);

    expect(varieties).toEqual([]);
  });

  it("fails when SISAP answers any other message instead of the report", async () => {
    serveReport(
      "<p class=mensajeDeError>Ocurrió un problema al generar el reporte. Inténtelo nuevamente.</p>",
    );

    await expect(createRepository().fetchMonthlyPrices(JUNIN_QUERY)).rejects.toThrow(
      InvalidSourcePayloadError,
    );
  });

  it.each([
    ["a page without the report", "<html><body>Mantenimiento</body></html>"],
    [
      "a price that is not a number",
      "<table><tr class=encabezado><td>C&oacute;digo</td><td>Producto</td><td>Eq</td><td>A&ntilde;o</td><td>Precios</td><td>Anual</td><td>Dic</td></tr>" +
        "<tr class=contenido><td><b>061101 </b></td><td colspan=8><b>Limon sutil</td></tr>" +
        "<tr class=contenido><td></td><td>Kilogramo</td><td class=numero>1.00</td><td colspan=6></td></tr>" +
        "<tr class=contenido><td></td><td></td><td></td><td class=numero>2026 </td><td>Min. prom.</td><td class=numero>4.50</td><td class=numero>n.d.</td></tr></table>",
    ],
    [
      "a value row before any unit",
      "<table><tr class=encabezado><td>C&oacute;digo</td><td>Producto</td><td>Eq</td><td>A&ntilde;o</td><td>Precios</td><td>Anual</td><td>Dic</td></tr>" +
        "<tr class=contenido><td><b>061101 </b></td><td colspan=8><b>Limon sutil</td></tr>" +
        "<tr class=contenido><td></td><td></td><td></td><td class=numero>2026 </td><td>Min. prom.</td><td class=numero>4.50</td><td class=numero>4.63</td></tr></table>",
    ],
  ])("rejects %s", async (_problem, body) => {
    serveReport(body);

    await expect(createRepository().fetchMonthlyPrices(JUNIN_QUERY)).rejects.toBeInstanceOf(
      InvalidSourcePayloadError,
    );
  });
});
