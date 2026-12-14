import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PIURA_FORECAST, RAINFALL_WITH_NORMALS } from "../../weather.fixture";
import { ForecastStrip } from "./ForecastStrip";
import { RegionWeatherTiles } from "./RegionWeatherTiles";

describe("RegionWeatherTiles", () => {
  it("shows the rain of the last 30 days of the capital against its 2020–2025 average", () => {
    render(
      <RegionWeatherTiles
        departmentCode="20"
        rainfall={RAINFALL_WITH_NORMALS}
        forecast={PIURA_FORECAST}
      />,
    );

    const tile = screen.getByRole("article", { name: "Lluvia últimos 30 días" });
    expect(tile).toHaveTextContent("341 mm");
    expect(tile).toHaveTextContent("41 veces el promedio");
    expect(tile).toHaveTextContent("El promedio 2020–2025 para esas fechas es 8 mm.");
    expect(tile).toHaveTextContent(
      "Fuente: Open-Meteo, ERA5 · 2020–2025 · Calculado por Harvest Watch",
    );
    expect(tile).toHaveTextContent("Ciudad de Piura · del 8 nov al 7 dic 2026.");
    expect(tile).toHaveTextContent("Fuente: Open-Meteo, ERA5 · 7 dic 2026 · Modelo (estimación)");
  });

  it("shows the rain expected in the next 7 days", () => {
    render(
      <RegionWeatherTiles
        departmentCode="20"
        rainfall={RAINFALL_WITH_NORMALS}
        forecast={PIURA_FORECAST}
      />,
    );

    const tile = screen.getByRole("article", { name: "Pronóstico 7 días" });
    expect(tile).toHaveTextContent("230 mm");
    expect(tile).toHaveTextContent("Lluvia acumulada del 14 al 20 dic 2026.");
    expect(tile).toHaveTextContent("Fuente: Open-Meteo · 14 dic 2026 · Modelo (estimación)");
  });

  it("says when Open-Meteo could not be read", () => {
    render(
      <RegionWeatherTiles
        departmentCode="20"
        rainfall={{ status: "unavailable" }}
        forecast={{ status: "unavailable" }}
      />,
    );

    expect(screen.getByRole("region", { name: "Lluvia últimos 30 días" })).toHaveTextContent(
      "No pudimos obtener los datos de Open-Meteo.",
    );
    expect(screen.getByRole("region", { name: "Pronóstico 7 días" })).toBeInTheDocument();
  });
});

describe("ForecastStrip", () => {
  it("shows each of the next 7 days with rain, probability and temperatures", () => {
    render(<ForecastStrip departmentCode="20" forecast={PIURA_FORECAST} />);

    const section = screen.getByRole("region", { name: "Pronóstico de los próximos 7 días" });
    const days = within(within(section).getByRole("list")).getAllByRole("listitem");
    expect(days).toHaveLength(7);
    expect(days[0]).toHaveTextContent("Lun 14 · hoy");
    expect(days[1]).toHaveTextContent("Mar 15");
    expect(days[1]).toHaveTextContent("34,3 mm");
    expect(days[1]).toHaveTextContent("Prob. 96 %");
    expect(days[1]).toHaveTextContent("25° / 33°");
    expect(section).toHaveTextContent("Ciudad de Piura.");
    expect(section).toHaveTextContent("Fuente: Open-Meteo · 14 dic 2026 · Modelo (estimación)");
  });
});
