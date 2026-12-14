import { describe, expect, it } from "vitest";

import { makeGetPricesCsv } from "./get-prices-csv";
import type { PricesScreen } from "./get-prices-screen";

const TODAY = { year: 2026, month: 12, day: 13 };
const PIURA = { code: "200000", name: "Piura" };

const PIURA_SCREEN: PricesScreen = {
  region: PIURA,
  regions: [PIURA],
  foods: [{ productCode: "0611", name: "Limón" }],
  filters: { food: null, marketLevel: null },
  regionalPrices: {
    status: "available",
    largestRises: [],
    data: {
      region: PIURA,
      months: [
        { year: 2026, month: 10 },
        { year: 2026, month: 11 },
        { year: 2026, month: 12 },
      ],
      foods: [
        {
          productCode: "0611",
          foodName: "Limón",
          rows: [
            {
              varietyCode: "061101",
              varietyName: "Limon sutil bolsa",
              marketLevel: "wholesale",
              publishedUnit: { name: "Bolsa", kilograms: 50 },
              pricesPerKilogram: [2, 2.02, 2.5],
              variationPercentage: 23.762376,
              riskLevel: "high",
            },
            {
              varietyCode: "061101",
              varietyName: 'Limon sutil, "granel"',
              marketLevel: "retail",
              publishedUnit: { name: "Kilogramo", kilograms: 1 },
              pricesPerKilogram: [4.19, null, 4.63],
              variationPercentage: null,
              riskLevel: null,
            },
          ],
        },
        { productCode: "0228", foodName: "Tomate", rows: [] },
      ],
      provenance: {
        source: "MIDAGRI, SISAP",
        observedAt: TODAY,
        retrievedAt: TODAY,
        kind: "official",
      },
    },
  },
};

function csvFor(pricesScreen: PricesScreen) {
  const requests: unknown[] = [];
  const getPricesCsv = makeGetPricesCsv({
    getPricesScreen: async (input) => {
      requests.push(input);
      return pricesScreen;
    },
  });
  return {
    requests,
    csv: getPricesCsv({ regionCode: "200000", foodCode: "0611", marketLevel: null, today: TODAY }),
  };
}

describe("getPricesCsv", () => {
  it("asks for the same selection as the screen", async () => {
    const { requests, csv } = csvFor(PIURA_SCREEN);
    await csv;

    expect(requests).toEqual([
      { regionCode: "200000", foodCode: "0611", marketLevel: null, today: TODAY },
    ]);
  });

  it("names the file after the region and the day", async () => {
    const { csv } = csvFor(PIURA_SCREEN);

    expect((await csv)?.fileName).toBe("precios-piura-2026-12-13.csv");
  });

  it("writes one line per variety and market level, with source, date and data kind", async () => {
    const { csv } = csvFor(PIURA_SCREEN);

    expect((await csv)?.content).toBe(
      [
        "\uFEFFRegión,Alimento,Código de variedad,Variedad,Mercado,Unidad publicada,Kg por unidad,Precio por kg 2026-10,Precio por kg 2026-11,Precio por kg 2026-12 (en curso),Variación % frente al mes anterior,Riesgo de alza,Fuente,Fecha de consulta,Tipo de dato",
        'Piura,Limón,061101,Limon sutil bolsa,Mayorista,Bolsa,50,2.00,2.02,2.50,23.76,Alto,"MIDAGRI, SISAP",2026-12-13,Calculado por Harvest Watch a partir de dato oficial',
        'Piura,Limón,061101,"Limon sutil, ""granel""",Minorista,Kilogramo,1,4.19,,4.63,,,"MIDAGRI, SISAP",2026-12-13,Calculado por Harvest Watch a partir de dato oficial',
        "",
      ].join("\r\n"),
    );
  });

  it("gives no file when SISAP could not be reached", async () => {
    const { csv } = csvFor({ ...PIURA_SCREEN, regionalPrices: { status: "unavailable" } });

    expect(await csv).toBeNull();
  });
});
