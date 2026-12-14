import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RegionCropProduction } from "./RegionCropProduction";

describe("RegionCropProduction", () => {
  it("lists what the region produces, its national share and its harvest months", () => {
    render(
      <RegionCropProduction
        regionName="Piura"
        cropProduction={{
          status: "available",
          data: {
            crops: [
              {
                cropName: "Limón",
                cropType: "Fruta",
                campaign: "2025",
                nationalSharePercentage: 40,
                harvestMonths: [12, 1, 2],
                dashboardUrl: "https://siea.midagri.gob.pe/portal/example",
              },
            ],
            provenance: {
              source: "MIDAGRI, SIEA",
              observedAt: { year: 2026, month: 11, day: 30 },
              retrievedAt: { year: 2026, month: 12, day: 14 },
              kind: "calculated",
            },
          },
        }}
      />,
    );

    const section = screen.getByRole("region", { name: "Qué produce Piura" });
    const cells = within(within(section).getAllByRole("row")[1]).getAllByRole("cell");
    expect(cells.map((cell) => cell.textContent)).toEqual([
      "Limón",
      "Fruta",
      "40 %",
      "Dic, Ene, Feb",
      "2025",
    ]);
    expect(section).toHaveTextContent(
      "Fuente: MIDAGRI, SIEA · 30 nov 2026 · Calculado por Harvest Watch",
    );
  });

  it("says the SIEA source is pending while nothing is recorded", () => {
    render(<RegionCropProduction regionName="Piura" cropProduction={{ status: "not-recorded" }} />);

    const section = screen.getByRole("region", { name: "Qué produce Piura" });
    expect(section).toHaveTextContent("Fuente por integrar");
    expect(section).toHaveTextContent(
      "El peso en la producción nacional y el calendario de cosecha se cargarán desde los tableros de MIDAGRI-SIEA.",
    );
  });
});
