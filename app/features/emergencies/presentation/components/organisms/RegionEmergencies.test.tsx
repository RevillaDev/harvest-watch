import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { RegionEmergenciesBlock } from "../../../application/use-cases/get-region-emergencies";
import { MostAffectedDistrictsTable } from "./MostAffectedDistrictsTable";
import { RegionEmergencyTiles } from "./RegionEmergencyTiles";

function district(
  district: string,
  province: string,
  districtUbigeo: string,
  emergencies: number,
  affectedPeople: number,
  cropHectaresDamaged: number,
) {
  return {
    districtUbigeo,
    province,
    district,
    emergencies,
    heavyRainEmergencies: 0,
    affectedPeople,
    homelessPeople: 0,
    cropHectaresDestroyed: 0,
    cropHectaresDamaged,
    roadKilometersDamaged: 0,
  };
}

const PIURA: RegionEmergenciesBlock = {
  status: "available",
  data: {
    period: { from: { year: 2026, month: 1, day: 1 }, until: { year: 2026, month: 6, day: 30 } },
    damage: {
      emergencies: 388,
      heavyRainEmergencies: 215,
      affectedPeople: 39173,
      homelessPeople: 6627,
      cropHectaresDestroyed: 254.85,
      cropHectaresDamaged: 1639.55,
      roadKilometersDamaged: 719.25,
    },
    deaths: 10,
    mostAffectedDistricts: [
      district("Paimas", "Ayabaca", "200207", 4, 5480, 0),
      district("Chulucanas", "Morropón", "200401", 16, 1724, 989.54),
    ],
    districtCount: 60,
    provenance: {
      source: "INDECI, datos abiertos",
      observedAt: { year: 2026, month: 6, day: 30 },
      retrievedAt: { year: 2026, month: 12, day: 14 },
      kind: "calculated",
    },
  },
};

const SOURCE = "Fuente: INDECI, datos abiertos · 1 ene – 30 jun 2026 · Calculado por Harvest Watch";

describe("RegionEmergencyTiles", () => {
  it("shows the emergencies and the crops damaged in the department", () => {
    render(<RegionEmergencyTiles regionEmergencies={PIURA} />);

    const emergencies = screen.getByRole("article", { name: "Emergencias en 2026" });
    expect(emergencies).toHaveTextContent("388");
    expect(emergencies).toHaveTextContent(
      "215 por lluvias intensas · 39 173 personas afectadas · 10 fallecidos.",
    );
    expect(emergencies).toHaveTextContent(SOURCE);
    const crops = screen.getByRole("article", { name: "Cultivos dañados en 2026" });
    expect(crops).toHaveTextContent("1 640 ha");
    expect(crops).toHaveTextContent("255 ha destruidas. Además, 719 km de vías dañadas.");
  });
});

describe("RegionEmergencyTiles in a province or district", () => {
  it("names the area chosen in the tile titles", () => {
    render(<RegionEmergencyTiles regionEmergencies={PIURA} areaName="provincia de Sullana" />);

    expect(
      screen.getByRole("article", { name: "Emergencias en 2026 · provincia de Sullana" }),
    ).toHaveTextContent("388");
    expect(
      screen.getByRole("article", { name: "Cultivos dañados en 2026 · provincia de Sullana" }),
    ).toHaveTextContent("1 640 ha");
  });
});

describe("MostAffectedDistrictsTable", () => {
  it("lists the districts with the most affected people, with their UBIGEO", () => {
    render(<MostAffectedDistrictsTable regionEmergencies={PIURA} />);

    const section = screen.getByRole("region", { name: "Distritos más afectados en 2026" });
    expect(section).toHaveTextContent("Ordenados por personas afectadas. Datos de enero a junio.");
    const rows = within(section).getAllByRole("row");
    expect(
      within(rows[1])
        .getAllByRole("cell")
        .map((cell) => cell.textContent),
    ).toEqual(["Paimas", "Ayabaca", "200207", "4", "5\u00a0480", "0"]);
    expect(within(rows[2]).getAllByRole("cell").at(-1)?.textContent).toBe("990");
    expect(section).toHaveTextContent(SOURCE);
  });

  it("names the area chosen, also when INDECI has no emergency there", () => {
    const withoutDistricts: RegionEmergenciesBlock =
      PIURA.status === "available"
        ? {
            status: "available",
            data: { ...PIURA.data, mostAffectedDistricts: [], districtCount: 0 },
          }
        : PIURA;

    render(
      <MostAffectedDistrictsTable
        regionEmergencies={withoutDistricts}
        areaName="distrito de Marcavelica"
      />,
    );

    const section = screen.getByRole("region", {
      name: "Distritos más afectados en 2026 · distrito de Marcavelica",
    });
    expect(section).toHaveTextContent(
      "INDECI no registra emergencias en el distrito de Marcavelica.",
    );
  });
});
