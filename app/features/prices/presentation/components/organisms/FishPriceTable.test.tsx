import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FishPriceTable } from "./FishPriceTable";

describe("FishPriceTable", () => {
  it("shows the recorded fish prices with their source and a link to the document", () => {
    render(
      <FishPriceTable
        fishPrices={{
          status: "available",
          data: {
            prices: [
              {
                species: "Bonito",
                market: "Mercado mayorista pesquero",
                marketLevel: "wholesale",
                pricePerKilogram: 9.5,
              },
            ],
            documentUrl: "https://example.gob.pe/boletin.pdf",
            provenance: {
              source: "Fuente oficial de ejemplo",
              observedAt: { year: 2026, month: 12, day: 12 },
              retrievedAt: { year: 2026, month: 12, day: 14 },
              kind: "official",
            },
          },
        }}
      />,
    );

    const section = screen.getByRole("region", { name: "Pescado" });
    const cells = within(within(section).getAllByRole("row")[1]).getAllByRole("cell");
    expect(cells.map((cell) => cell.textContent)).toEqual([
      "Bonito",
      "Mercado mayorista pesquero (mayorista)",
      "S/ 9,50",
    ]);
    expect(section).toHaveTextContent(
      "Fuente: Fuente oficial de ejemplo · 12 dic 2026 · Dato oficial",
    );
    expect(within(section).getByRole("link", { name: "Ver documento" })).toHaveAttribute(
      "href",
      "https://example.gob.pe/boletin.pdf",
    );
  });

  it("says the fish price source is pending while nothing is recorded", () => {
    render(<FishPriceTable fishPrices={{ status: "not-recorded" }} />);

    const section = screen.getByRole("region", { name: "Pescado" });
    expect(section).toHaveTextContent("Fuente por integrar");
    expect(section).toHaveTextContent(
      "SISAP no publica precios de pescado. Se mostrarán cuando se transcriba su fuente oficial.",
    );
  });
});
