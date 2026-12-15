import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { LemonRiseInLimaAndPiuraBlock } from "../../../application/use-cases/get-lemon-rise-in-lima-and-piura";
import { LemonRiseNote } from "./LemonRiseNote";

const TODAY = { year: 2026, month: 12, day: 15 };

function rise(limaVariation: number, piuraVariation: number): LemonRiseInLimaAndPiuraBlock {
  return {
    status: "available",
    data: {
      previousMonth: { year: 2026, month: 11 },
      currentMonth: { year: 2026, month: 12 },
      regions: [
        { regionName: "Lima", pricePerKilogram: 1.49, variationPercentage: limaVariation },
        { regionName: "Piura", pricePerKilogram: 2.51, variationPercentage: piuraVariation },
      ],
      provenance: {
        source: "MIDAGRI, SISAP",
        observedAt: TODAY,
        retrievedAt: TODAY,
        kind: "calculated",
      },
    },
  };
}

describe("LemonRiseNote", () => {
  it("compares the wholesale bag lemon of Lima and Piura, with its source", () => {
    render(<LemonRiseNote lemonRise={rise(24.39, 24.64)} />);

    expect(
      screen.getByText(
        "Limón sutil en bolsa, mayorista, diciembre (en curso) frente a noviembre: en Lima sube 24,4 % (S/ 1,49 por kg) y en Piura sube 24,6 % (S/ 2,51 por kg).",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Fuente: MIDAGRI, SISAP · 15 dic 2026 · Calculado por Harvest Watch"),
    ).toBeInTheDocument();
  });

  it("says when the price goes down or does not change", () => {
    render(<LemonRiseNote lemonRise={rise(-3.04, 0)} />);

    expect(screen.getByText(/en Lima baja 3,0 % .* y en Piura no cambia \(/)).toBeInTheDocument();
  });

  it("shows nothing when SISAP has no comparison", () => {
    const { container } = render(<LemonRiseNote lemonRise={{ status: "unavailable" }} />);

    expect(container).toBeEmptyDOMElement();
  });
});
