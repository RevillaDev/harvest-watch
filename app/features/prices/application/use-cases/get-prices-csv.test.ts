import { describe, expect, it } from "vitest";

import { makeGetPricesCsv } from "./get-prices-csv";
import type { PricesPageScreen } from "./get-prices-page";

const TODAY = { year: 2026, month: 12, day: 13 };
const PIURA = { code: "200000", name: "Piura" };

const PIURA_SCREEN: Extract<PricesPageScreen, { view: "region" }> = {
  view: "region",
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

const LEMON_IN_ALL_REGIONS: Extract<PricesPageScreen, { view: "all-regions" }> = {
  view: "all-regions",
  regions: [PIURA],
  foods: [{ productCode: "0611", name: "Limón" }],
  filters: { food: { productCode: "0611", name: "Limón" }, marketLevel: null },
  foodAcrossRegions: {
    status: "available",
    data: {
      food: { productCode: "0611", foodName: "Limón" },
      months: [
        { year: 2026, month: 10 },
        { year: 2026, month: 11 },
        { year: 2026, month: 12 },
      ],
      rows: [
        {
          regionCode: "100000",
          regionName: "Huánuco",
          varietyCode: "061101",
          varietyName: "Limon sutil bolsa",
          marketLevel: "retail",
          publishedUnit: { name: "Kilogramo", kilograms: 1 },
          pricesPerKilogram: [3.05, 3.08, 3.54],
          variationPercentage: 14.935065,
          riskLevel: "watch",
        },
      ],
      regionsAsked: 25,
      regionsRead: 25,
      regionsWithPrices: 23,
      provenance: {
        source: "MIDAGRI, SISAP",
        observedAt: TODAY,
        retrievedAt: TODAY,
        kind: "official",
      },
    },
  },
};

function csvFor(pricesScreen: PricesPageScreen) {
  const requests: unknown[] = [];
  const getPricesCsv = makeGetPricesCsv({
    getPricesPage: async (input) => {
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

  it("writes the chosen food of every region, named after the food", async () => {
    const { csv } = csvFor(LEMON_IN_ALL_REGIONS);

    expect(await csv).toEqual({
      fileName: "precios-limon-todas-las-regiones-2026-12-13.csv",
      content: [
        "\uFEFFRegión,Alimento,Código de variedad,Variedad,Mercado,Unidad publicada,Kg por unidad,Precio por kg 2026-10,Precio por kg 2026-11,Precio por kg 2026-12 (en curso),Variación % frente al mes anterior,Riesgo de alza,Fuente,Fecha de consulta,Tipo de dato",
        'Huánuco,Limón,061101,Limon sutil bolsa,Minorista,Kilogramo,1,3.05,3.08,3.54,14.94,Vigilar,"MIDAGRI, SISAP",2026-12-13,Calculado por Harvest Watch a partir de dato oficial',
        "",
      ].join("\r\n"),
    });
  });

  it("gives no file for every region until a food is chosen", async () => {
    const { csv } = csvFor({
      ...LEMON_IN_ALL_REGIONS,
      filters: { food: null, marketLevel: null },
      foodAcrossRegions: { status: "no-food-chosen" },
    });

    expect(await csv).toBeNull();
  });
});
