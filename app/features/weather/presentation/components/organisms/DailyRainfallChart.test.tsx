import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { DepartmentRainfallBlock } from "../../../application/use-cases/get-department-rainfall";
import { PIURA_FORECAST, RAINFALL_WITH_NORMALS } from "../../weather.fixture";
import { DailyRainfallChart } from "./DailyRainfallChart";

function withDays(rainfall: DepartmentRainfallBlock): DepartmentRainfallBlock {
  if (rainfall.status !== "available") return rainfall;
  return {
    ...rainfall,
    data: {
      ...rainfall.data,
      departments: rainfall.data.departments.map((department) => ({
        ...department,
        days: Array.from({ length: 30 }, (_, index) => {
          const date =
            index < 23
              ? { year: 2026, month: 11, day: 8 + index }
              : { year: 2026, month: 12, day: index - 22 };
          return { date, precipitationMillimeters: index === 29 ? 100.5 : 1 };
        }),
      })),
    },
  };
}

describe("DailyRainfallChart", () => {
  it("draws the observed days, the days without data and the forecast, with a legend", () => {
    render(
      <DailyRainfallChart
        departmentCode="20"
        rainfall={withDays(RAINFALL_WITH_NORMALS)}
        forecast={PIURA_FORECAST}
      />,
    );

    const section = screen.getByRole("region", { name: "Lluvia día a día" });
    expect(section).toHaveTextContent("mm por día · Ciudad de Piura · del 8 nov al 20 dic 2026.");
    expect(within(section).getByRole("list", { name: "Leyenda" })).toHaveTextContent(
      /Observado.*Sin dato.*Pronóstico/,
    );
    expect(
      within(section).getByRole("img", {
        name: "Lluvia diaria en la ciudad de Piura del 8 nov al 20 dic 2026. Día más lluvioso: 7 dic, 100,5 mm.",
      }),
    ).toBeInTheDocument();
    expect(section).toHaveTextContent("Promedio 2020–2025: 0,3 mm por día");
    expect(section).toHaveTextContent(
      "Fuente: Open-Meteo, ERA5 · 2020–2025 · Calculado por Harvest Watch",
    );
  });

  it("offers the same values as a table", () => {
    render(
      <DailyRainfallChart
        departmentCode="20"
        rainfall={withDays(RAINFALL_WITH_NORMALS)}
        forecast={PIURA_FORECAST}
      />,
    );

    const table = screen.getByRole("table", { name: "Lluvia diaria en la ciudad de Piura, en mm" });
    const rows = within(table).getAllByRole("row");
    expect(rows).toHaveLength(1 + 43);
    expect(
      within(rows[30])
        .getAllByRole("cell")
        .map((cell) => cell.textContent),
    ).toEqual(["100,5", "Observado"]);
    expect(
      within(rows[31])
        .getAllByRole("cell")
        .map((cell) => cell.textContent),
    ).toEqual(["Sin dato", "Sin dato"]);
    expect(
      within(rows[37])
        .getAllByRole("cell")
        .map((cell) => cell.textContent),
    ).toEqual(["2,1", "Pronóstico (hoy)"]);
  });

  it("names both sources under the chart", () => {
    render(
      <DailyRainfallChart
        departmentCode="20"
        rainfall={withDays(RAINFALL_WITH_NORMALS)}
        forecast={PIURA_FORECAST}
      />,
    );

    const section = screen.getByRole("region", { name: "Lluvia día a día" });
    expect(section).toHaveTextContent(
      "Fuente: Open-Meteo, ERA5 · 7 dic 2026 · Modelo (estimación)",
    );
    expect(section).toHaveTextContent("Fuente: Open-Meteo · 14 dic 2026 · Modelo (estimación)");
  });

  it("says when Open-Meteo could not be read", () => {
    render(
      <DailyRainfallChart
        departmentCode="20"
        rainfall={{ status: "unavailable" }}
        forecast={PIURA_FORECAST}
      />,
    );

    expect(screen.getByRole("region", { name: "Lluvia día a día" })).toHaveTextContent(
      "No pudimos obtener la lluvia diaria de Open-Meteo.",
    );
  });
});
