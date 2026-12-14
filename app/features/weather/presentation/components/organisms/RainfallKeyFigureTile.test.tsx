import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type {
  DepartmentRainfallBlock,
  DepartmentRainfallSummary,
} from "../../../application/use-cases/get-department-rainfall";
import { RainfallKeyFigureTile } from "./RainfallKeyFigureTile";

function department(
  departmentCode: string,
  departmentName: string,
  capitalName: string,
  rainfallMillimeters: number,
  normalRainfallMillimeters: number | null,
): DepartmentRainfallSummary {
  return {
    departmentCode,
    departmentName,
    capitalName,
    rainfallMillimeters,
    normalRainfallMillimeters,
    multipleOfNormal:
      normalRainfallMillimeters === null ? null : rainfallMillimeters / normalRainfallMillimeters,
    days: [],
  };
}

function rainfall(departments: DepartmentRainfallSummary[]): DepartmentRainfallBlock {
  return {
    status: "available",
    data: {
      window: { from: { year: 2026, month: 11, day: 8 }, until: { year: 2026, month: 12, day: 7 } },
      normalPeriod: { firstYear: 2020, lastYear: 2025 },
      normalProvenance: {
        source: "Open-Meteo, ERA5",
        observedAt: { year: 2025, month: 12, day: 31 },
        retrievedAt: { year: 2026, month: 12, day: 15 },
        kind: "calculated",
      },
      departments,
      provenance: {
        source: "Open-Meteo, ERA5",
        observedAt: { year: 2026, month: 12, day: 7 },
        retrievedAt: { year: 2026, month: 12, day: 14 },
        kind: "model",
      },
    },
  };
}

describe("RainfallKeyFigureTile", () => {
  it("shows the capital that got the most rain against its 2020–2025 average", () => {
    render(
      <RainfallKeyFigureTile
        rainfall={rainfall([
          department("06", "Cajamarca", "Cajamarca", 585.9, 150),
          department("20", "Piura", "Piura", 340.5, 8.3),
        ])}
      />,
    );

    const tile = screen.getByRole("article", { name: "Lluvia en Piura · últimos 30 días" });
    expect(tile).toHaveTextContent("341 mm");
    expect(tile).toHaveTextContent("Del 8 nov al 7 dic 2026.");
    expect(tile).toHaveTextContent("El promedio 2020–2025 para las mismas fechas es 8 mm.");
    expect(tile).toHaveTextContent(
      "Fuente: Open-Meteo, ERA5 · 2020–2025 · Calculado por Harvest Watch",
    );
    expect(tile).toHaveTextContent("41 veces el promedio");
    expect(tile).toHaveTextContent(
      "La capital con más lluvia frente a su promedio 2020–2025 entre las 25 capitales.",
    );
    expect(tile).toHaveTextContent("Fuente: Open-Meteo, ERA5 · 7 dic 2026 · Modelo (estimación)");
  });

  it("names the department when its capital has another name", () => {
    render(
      <RainfallKeyFigureTile
        rainfall={rainfall([
          department("06", "Cajamarca", "Cajamarca", 585.9, 150),
          department("13", "La Libertad", "Trujillo", 70.6, 1.4),
        ])}
      />,
    );

    expect(
      screen.getByRole("article", { name: "Lluvia en Trujillo (La Libertad) · últimos 30 días" }),
    ).toHaveTextContent("50 veces el promedio");
  });

  it("shows the capital with the most rain while the average is not recorded", () => {
    render(
      <RainfallKeyFigureTile
        rainfall={rainfall([
          department("06", "Cajamarca", "Cajamarca", 585.9, null),
          department("20", "Piura", "Piura", 340.5, null),
        ])}
      />,
    );

    const tile = screen.getByRole("article", { name: "Lluvia en Cajamarca · últimos 30 días" });
    expect(tile).toHaveTextContent("586 mm");
    expect(tile).toHaveTextContent("La capital con más lluvia entre las 25 capitales.");
    expect(tile).toHaveTextContent("Todavía no hay promedio 2020–2025 para comparar.");
    expect(tile).not.toHaveTextContent("veces el promedio");
  });

  it("says when Open-Meteo could not be read", () => {
    render(<RainfallKeyFigureTile rainfall={{ status: "unavailable" }} />);

    expect(screen.getByRole("region", { name: "Lluvia · últimos 30 días" })).toHaveTextContent(
      "No pudimos obtener los datos de Open-Meteo. Vuelve a intentarlo más tarde.",
    );
  });
});
