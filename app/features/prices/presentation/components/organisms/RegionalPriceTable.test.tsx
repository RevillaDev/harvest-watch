import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { RegionalPrices } from "../../../application/use-cases/get-regional-prices";
import { RegionalPriceTable } from "./RegionalPriceTable";

const TODAY = { year: 2026, month: 12, day: 13 };
const KILOGRAM = { name: "Kilogramo", kilograms: 1 };

const JUNIN_PRICES: RegionalPrices = {
  region: { code: "120000", name: "Junín" },
  months: [
    { year: 2026, month: 10 },
    { year: 2026, month: 11 },
    { year: 2026, month: 12 },
  ],
  foods: [
    {
      productCode: "0104",
      foodName: "Papa",
      rows: [
        {
          varietyCode: "010411",
          varietyName: "Papa canchan",
          marketLevel: "wholesale",
          publishedUnit: KILOGRAM,
          pricesPerKilogram: [1.17, 1.51, 3.1],
          variationPercentage: 105.298,
          riskLevel: "very-high",
        },
        {
          varietyCode: "010411",
          varietyName: "Papa canchan",
          marketLevel: "retail",
          publishedUnit: KILOGRAM,
          pricesPerKilogram: [1.77, 2.01, 3.89],
          variationPercentage: 93.53,
          riskLevel: "very-high",
        },
      ],
    },
    {
      productCode: "0401",
      foodName: "Arroz",
      rows: [
        {
          varietyCode: "040103",
          varietyName: "Arroz extra",
          marketLevel: "wholesale",
          publishedUnit: { name: "Saco", kilograms: 50 },
          pricesPerKilogram: [3.68, 3.69, 3.7],
          variationPercentage: 0.298,
          riskLevel: "stable",
        },
        {
          varietyCode: "040103",
          varietyName: "Arroz extra",
          marketLevel: "retail",
          publishedUnit: KILOGRAM,
          pricesPerKilogram: [4.37, 4.31, null],
          variationPercentage: null,
          riskLevel: null,
        },
      ],
    },
    { productCode: "0611", foodName: "Limón", rows: [] },
  ],
  provenance: {
    source: "MIDAGRI, SISAP",
    observedAt: TODAY,
    retrievedAt: TODAY,
    kind: "official",
  },
};

const DOWNLOAD_HREF = "/precios.csv?region=120000";

function renderTable(marketLevelFilter: "wholesale" | "retail" | null = null) {
  render(
    <RegionalPriceTable
      regionalPrices={JUNIN_PRICES}
      marketLevelFilter={marketLevelFilter}
      downloadHref={DOWNLOAD_HREF}
    />,
  );
  return screen.getByRole("region", { name: "Precios en Junín" });
}

function cellTexts(row: HTMLElement) {
  return within(row)
    .getAllByRole("cell")
    .map((cell) => cell.textContent);
}

describe("RegionalPriceTable", () => {
  it("names the months, marking the current one as in progress", () => {
    const section = renderTable();

    expect(
      within(section)
        .getAllByRole("columnheader")
        .map((header) => header.textContent),
    ).toEqual([
      "Variedad",
      "Mercado",
      "Octubre 2026",
      "Noviembre 2026",
      "Diciembre 2026 (en curso)",
      "Variación",
      "Riesgo",
    ]);
  });

  it("shows each variety per kilogram with its variation against the previous month", () => {
    const section = renderTable();

    const canchanWholesale = within(section).getAllByRole("row")[2];
    expect(canchanWholesale && cellTexts(canchanWholesale)).toEqual([
      "Papa canchan",
      "Mayorista",
      "S/ 1,17",
      "S/ 1,51",
      "S/ 3,10",
      "Sube +105 %",
      "Muy alto",
    ]);
  });

  it("groups the varieties under each food", () => {
    const section = renderTable();

    expect(within(section).getByRole("rowheader", { name: "Papa" })).toBeInTheDocument();
    expect(within(section).getByRole("rowheader", { name: "Arroz" })).toBeInTheDocument();
  });

  it("says in which unit SISAP published a price that was converted to kilograms", () => {
    const section = renderTable();

    expect(within(section).getByText("Publicado por saco de 50 kg")).toBeInTheDocument();
    expect(within(section).getAllByText(/Publicado por/)).toHaveLength(1);
  });

  it("marks a month without data and leaves its variation empty", () => {
    const section = renderTable();

    const riceRetail = within(section).getAllByRole("row")[6];
    expect(riceRetail && cellTexts(riceRetail)).toEqual([
      "Arroz extra",
      "Minorista",
      "S/ 4,37",
      "S/ 4,31",
      "Sin dato",
      "Sin dato",
      "Sin dato",
    ]);
  });

  it("says when a food has no prices published in the region", () => {
    const section = renderTable();

    expect(section).toHaveTextContent("Limón: SISAP no publica precios en esta región.");
  });

  it("names the market level a food lacks when only one level is shown", () => {
    const section = renderTable("retail");

    expect(section).toHaveTextContent("Limón: SISAP no publica precios minoristas en esta región.");
  });

  it("offers the shown prices as a CSV file", () => {
    const section = renderTable();

    expect(within(section).getByRole("link", { name: "Descargar CSV" })).toHaveAttribute(
      "href",
      DOWNLOAD_HREF,
    );
  });

  it("lets keyboard users scroll the table on narrow screens", () => {
    const section = renderTable();

    expect(
      within(section).getByRole("group", { name: "Tabla de precios en Junín" }),
    ).toHaveAttribute("tabindex", "0");
  });

  it("names the source and says which figures are calculated", () => {
    const section = renderTable();

    expect(
      within(section).getByText("Fuente: MIDAGRI, SISAP · 13 dic 2026 · Dato oficial"),
    ).toBeInTheDocument();
    expect(section).toHaveTextContent(
      "El precio por kg y la variación los calcula Harvest Watch con la equivalencia que publica SISAP.",
    );
  });

  it("explains the risk rule and leaves the risk empty without a variation", () => {
    const section = renderTable();

    const riceRetail = within(section).getAllByRole("row")[6];
    expect(riceRetail && cellTexts(riceRetail).at(-1)).toBe("Sin dato");
    expect(section).toHaveTextContent(
      "Riesgo de alza según la variación frente al mes anterior: Muy alto desde +50 %, Alto desde +20 %, Vigilar desde +5 % y Estable por debajo. Lo calcula Harvest Watch.",
    );
  });
});
