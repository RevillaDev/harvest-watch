import { render, screen, within } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { describe, expect, it } from "vitest";

import type { NationalPriceRisksBlock } from "../../../application/use-cases/get-national-price-risks";
import { NationalPriceRiskTable } from "./NationalPriceRiskTable";

function priceRisks(region: { code: string; name: string } | null): NationalPriceRisksBlock {
  return {
    status: "available",
    data: {
      rows: [
        {
          productCode: "0228",
          foodName: "Tomate",
          varietyName: "Tomate",
          regionName: "Piura",
          regionCode: "200000",
          marketLevel: "wholesale",
          previousPricePerKilogram: 3.87,
          pricePerKilogram: 7.3,
          variationPercentage: 88.6,
          riskLevel: "very-high",
        },
      ],
      previousMonth: { year: 2026, month: 11 },
      currentMonth: { year: 2026, month: 12 },
      regionsRead: region === null ? 25 : 1,
      regionsAsked: region === null ? 25 : 1,
      region,
      provenance: {
        source: "MIDAGRI, SISAP",
        observedAt: { year: 2026, month: 12, day: 14 },
        retrievedAt: { year: 2026, month: 12, day: 14 },
        kind: "calculated",
      },
    },
  };
}

function renderTable(nationalPriceRisks: NationalPriceRisksBlock) {
  const Stub = createRoutesStub([
    {
      path: "/",
      Component: () => <NationalPriceRiskTable nationalPriceRisks={nationalPriceRisks} />,
    },
  ]);
  render(<Stub initialEntries={["/"]} />);
}

describe("NationalPriceRiskTable", () => {
  it("names, for each food, the region where it rose the most in the country", async () => {
    renderTable(priceRisks(null));

    const table = await screen.findByRole("region", { name: "Alimentos con riesgo de alza" });
    expect(table).toHaveTextContent(
      "Para cada alimento, la región donde más subió su precio por kg en diciembre frente a noviembre, entre 25 de 25 regiones de SISAP.",
    );
    expect(within(table).getByRole("link", { name: "Ver todos los precios" })).toHaveAttribute(
      "href",
      "/precios",
    );
  });

  it("names, for each food, the variety and market that rose the most in the chosen region", async () => {
    renderTable(priceRisks({ code: "200000", name: "Piura" }));

    const table = await screen.findByRole("region", {
      name: "Alimentos con riesgo de alza en Piura",
    });
    expect(table).toHaveTextContent(
      "Para cada alimento, la variedad y el mercado donde más subió su precio por kg en diciembre frente a noviembre en Piura, según SISAP.",
    );
    expect(within(table).getByRole("link", { name: "Ver los precios de Piura" })).toHaveAttribute(
      "href",
      "/precios?region=200000",
    );
    expect(within(table).getByRole("row", { name: /Tomate/ })).toHaveTextContent(
      "Piura (mayorista)S/ 3,87S/ 7,30",
    );
  });
});
