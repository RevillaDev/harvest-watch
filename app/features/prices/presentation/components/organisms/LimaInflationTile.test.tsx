import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { LimaInflationBlock } from "../../../application/use-cases/get-lima-inflation";
import { LimaInflationTile } from "./LimaInflationTile";

const TITLE = "Inflación Lima · 12 meses";

function inflation(foodAndBeveragesMonthlyChangePercentage: number | null): LimaInflationBlock {
  return {
    status: "available",
    data: {
      month: { year: 2026, month: 11 },
      twelveMonthInflationPercentage: 6.27143253602757,
      target: { lowestPercentage: 1, highestPercentage: 3 },
      targetComparison: "above",
      foodAndBeveragesMonthlyChangePercentage,
      provenance: {
        source: "BCRP, BCRPData",
        observedAt: { year: 2026, month: 11, day: 30 },
        retrievedAt: { year: 2026, month: 12, day: 14 },
        kind: "official",
      },
      foodChangeKind: "calculated",
    },
  };
}

describe("LimaInflationTile", () => {
  it("shows the inflation over 12 months, its month and its source", () => {
    render(<LimaInflationTile limaInflation={inflation(2.2855)} />);

    const tile = screen.getByRole("article", { name: TITLE });
    expect(tile).toHaveTextContent("6,27 %");
    expect(tile).toHaveTextContent("Noviembre 2026.");
    expect(tile).toHaveTextContent("Fuente: BCRP, BCRPData · 30 nov 2026 · Dato oficial");
  });

  it("compares the inflation with the BCRP target range", () => {
    render(<LimaInflationTile limaInflation={inflation(2.2855)} />);

    expect(screen.getByRole("article", { name: TITLE })).toHaveTextContent(
      "Sobre la meta del BCRP (1 % – 3 %)",
    );
  });

  it("says how much food and beverages rose in that month, calculated by Harvest Watch", () => {
    render(<LimaInflationTile limaInflation={inflation(2.2855)} />);

    const tile = screen.getByRole("article", { name: TITLE });
    expect(tile).toHaveTextContent("Alimentos y bebidas: +2,3 % solo en noviembre.");
    expect(tile).toHaveTextContent(
      "La variación de alimentos la calcula Harvest Watch con el índice del BCRP.",
    );
  });

  it("leaves out the food change when the month before is missing", () => {
    render(<LimaInflationTile limaInflation={inflation(null)} />);

    expect(screen.getByRole("article", { name: TITLE })).not.toHaveTextContent("Alimentos");
  });

  it("says the inflation could not be obtained when the BCRP fails", () => {
    render(<LimaInflationTile limaInflation={{ status: "unavailable" }} />);

    expect(screen.getByRole("region", { name: TITLE })).toHaveTextContent(
      "No pudimos obtener los datos del BCRP.",
    );
  });
});
