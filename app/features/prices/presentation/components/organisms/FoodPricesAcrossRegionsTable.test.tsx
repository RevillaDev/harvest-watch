import { render, screen, within } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { describe, expect, it } from "vitest";

import type {
  FoodPricesAcrossRegions,
  RegionVarietyPriceRow,
} from "../../../application/use-cases/get-food-prices-across-regions";
import { FoodPricesAcrossRegionsTable } from "./FoodPricesAcrossRegionsTable";

const TODAY = { year: 2026, month: 12, day: 14 };

function regionRow(overrides: Partial<RegionVarietyPriceRow>): RegionVarietyPriceRow {
  return {
    regionCode: "120000",
    regionName: "Junín",
    varietyCode: "010415",
    varietyName: "Papa yungay",
    marketLevel: "wholesale",
    publishedUnit: { name: "Kilogramo", kilograms: 1 },
    pricesPerKilogram: [1.13, 1.5, 3.5],
    variationPercentage: 133.33,
    riskLevel: "very-high",
    ...overrides,
  };
}

const POTATO: FoodPricesAcrossRegions = {
  food: { productCode: "0104", foodName: "Papa" },
  months: [
    { year: 2026, month: 10 },
    { year: 2026, month: 11 },
    { year: 2026, month: 12 },
  ],
  rows: [
    regionRow({}),
    regionRow({
      regionCode: "150000",
      regionName: "Lima",
      varietyCode: "010402",
      varietyName: "Papa blanca",
      marketLevel: "retail",
      publishedUnit: { name: "Saco", kilograms: 50 },
      pricesPerKilogram: [null, 2, 2.2],
      variationPercentage: 10,
      riskLevel: "watch",
    }),
  ],
  regionsAsked: 25,
  regionsRead: 24,
  regionsWithPrices: 22,
  provenance: {
    source: "MIDAGRI, SISAP",
    observedAt: { year: 2026, month: 12, day: 13 },
    retrievedAt: TODAY,
    kind: "official",
  },
};

function renderTable(foodAcrossRegions: FoodPricesAcrossRegions) {
  const Stub = createRoutesStub([
    {
      path: "/precios",
      Component: () => (
        <FoodPricesAcrossRegionsTable
          foodAcrossRegions={foodAcrossRegions}
          downloadHref="/precios.csv?region=todas&alimento=0104"
        />
      ),
    },
  ]);
  render(<Stub initialEntries={["/precios"]} />);
}

describe("FoodPricesAcrossRegionsTable", () => {
  it("shows each region's row with its prices, variation and risk", () => {
    renderTable(POTATO);

    const table = screen.getByRole("region", { name: "Papa en todas las regiones" });
    const rows = within(table).getAllByRole("row");
    expect(
      within(rows[0])
        .getAllByRole("columnheader")
        .map((cell) => cell.textContent),
    ).toEqual([
      "Región",
      "Variedad",
      "Mercado",
      "Octubre 2026",
      "Noviembre 2026",
      "Diciembre 2026 (en curso)",
      "Variación",
      "Riesgo",
    ]);
    expect(rows[1]).toHaveTextContent(
      /Junín.*Papa yungay.*Mayorista.*S\/ 1,13.*S\/ 1,50.*S\/ 3,50/,
    );
    expect(within(rows[1]).getByText("Muy alto")).toBeInTheDocument();
    expect(rows[2]).toHaveTextContent(
      /Lima.*Papa blanca.*Publicado por saco de 50 kg.*Minorista.*Sin dato/,
    );
  });

  it("downloads the table as CSV", () => {
    renderTable(POTATO);

    expect(screen.getByRole("link", { name: "Descargar CSV" })).toHaveAttribute(
      "href",
      "/precios.csv?region=todas&alimento=0104",
    );
  });

  it("links each region to its own prices of the food", () => {
    renderTable(POTATO);

    expect(screen.getByRole("link", { name: "Junín" })).toHaveAttribute(
      "href",
      "/precios?region=120000&alimento=0104",
    );
  });

  it("says how many regions publish the food and how many did not answer", () => {
    renderTable(POTATO);

    expect(
      screen.getByText(
        "SISAP publica precios de papa en 22 de las 25 regiones. 1 región no respondió; vuelve a intentarlo en unos minutos.",
      ),
    ).toBeInTheDocument();
  });

  it("names the source, its date and the data kind", () => {
    renderTable(POTATO);

    expect(screen.getByText(/Fuente: MIDAGRI, SISAP/)).toBeInTheDocument();
    expect(screen.getByText(/13 dic 2026/)).toBeInTheDocument();
  });

  it("says when no region publishes the food", () => {
    renderTable({ ...POTATO, rows: [], regionsWithPrices: 0, regionsRead: 25 });

    expect(
      screen.getByText("SISAP no publica precios de papa en ninguna región."),
    ).toBeInTheDocument();
  });
});
