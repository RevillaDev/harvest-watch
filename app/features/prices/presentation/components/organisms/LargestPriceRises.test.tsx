import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LargestPriceRises } from "./LargestPriceRises";

const TODAY = { year: 2026, month: 12, day: 14 };

const MONTHS = [
  { year: 2026, month: 10 },
  { year: 2026, month: 11 },
  { year: 2026, month: 12 },
];

const PROVENANCE = {
  source: "MIDAGRI, SISAP",
  observedAt: TODAY,
  retrievedAt: TODAY,
  kind: "official" as const,
};

function renderRises() {
  render(
    <LargestPriceRises
      months={MONTHS}
      provenance={PROVENANCE}
      largestRises={[
        {
          productCode: "0104",
          foodName: "Papa",
          varietyName: "Papa unica",
          marketLevel: "wholesale",
          pricePerKilogram: 4.71,
          variationPercentage: 79.77,
          riskLevel: "very-high",
        },
        {
          productCode: "0228",
          foodName: "Tomate",
          varietyName: "Tomate",
          marketLevel: "retail",
          pricePerKilogram: 5.84,
          variationPercentage: -0.51,
          riskLevel: "stable",
        },
      ]}
    />,
  );
}

describe("LargestPriceRises", () => {
  it("names the months it compares", () => {
    renderRises();

    const section = screen.getByRole("region", { name: "Mayor alza del mes por alimento" });
    expect(section).toHaveTextContent(
      "Para cada alimento, la variedad y el mercado cuyo precio por kilo más subió de noviembre a diciembre (en curso).",
    );
  });

  it("shows, on each card, the food, its price per kilo, where it was taken and its rise", () => {
    renderRises();

    const [potato, tomato] = within(
      screen.getByRole("list", { name: "Mayor alza por alimento" }),
    ).getAllByRole("listitem");
    expect(within(potato).getByRole("heading", { level: 3, name: "Papa" })).toBeVisible();
    expect(potato).toHaveTextContent("S/ 4,71 /kg");
    expect(potato).toHaveTextContent("Papa unica · mayorista · diciembre 2026 (en curso)");
    expect(potato).toHaveTextContent("Sube +80 % frente a noviembre");
    expect(tomato).toHaveTextContent("Tomate · minorista");
    expect(tomato).toHaveTextContent("Baja −1 % frente a noviembre");
    expect(within(potato).getByText("Muy alto")).toBeVisible();
    expect(within(tomato).getByText("Estable")).toBeVisible();
  });

  it("says the figures are calculated from SISAP, with their date", () => {
    renderRises();

    expect(
      screen.getByText("Fuente: MIDAGRI, SISAP · 14 dic 2026 · Calculado por Harvest Watch"),
    ).toBeVisible();
  });
});
