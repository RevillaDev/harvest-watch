import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { OceanKeyFigures } from "../../../application/use-cases/get-ocean-key-figures";
import { OceanKeyFigureTiles } from "./OceanKeyFigureTiles";

const RETRIEVED_ON = { year: 2026, month: 12, day: 14 };

type LatestOni = Extract<OceanKeyFigures["oceanicNinoIndex"], { status: "available" }>["data"];

function pastEvent(firstYear: number, lastYear: number, peakCelsius: number) {
  return {
    firstSeason: { season: "AMJ" as const, year: firstYear, anomalyCelsius: 0.7 },
    lastSeason: { season: "MAM" as const, year: lastYear, anomalyCelsius: 0.6 },
    peakSeason: { season: "NDJ" as const, year: firstYear, anomalyCelsius: peakCelsius },
    isOngoing: false,
  };
}

function latestOni(anomalyCelsius: number): LatestOni {
  return {
    latestSeason: { season: "SON", year: 2026, anomalyCelsius },
    strength: "very-strong-el-nino",
    strongestPastEvents: [pastEvent(1997, 1998, 2.37), pastEvent(2015, 2016, 2.59)],
    provenance: {
      source: "NOAA CPC",
      observedAt: { year: 2026, month: 11, day: 30 },
      retrievedAt: RETRIEVED_ON,
      kind: "official",
    },
  };
}

const AVAILABLE: OceanKeyFigures = {
  latestAnomalies: {
    status: "available",
    data: {
      regions: [
        {
          region: "nino-1-2",
          weekCenter: { year: 2026, month: 12, day: 9 },
          anomalyCelsius: 6.4,
          changeFromPreviousWeekCelsius: 0,
          changeFromFourWeeksAgo: {
            weekCenter: { year: 2026, month: 11, day: 11 },
            changeCelsius: 1,
          },
        },
        {
          region: "nino-3-4",
          weekCenter: { year: 2026, month: 12, day: 9 },
          anomalyCelsius: 3.6,
          changeFromPreviousWeekCelsius: 0.1,
          changeFromFourWeeksAgo: null,
        },
      ],
      provenance: {
        source: "NOAA CPC",
        observedAt: { year: 2026, month: 12, day: 9 },
        retrievedAt: RETRIEVED_ON,
        kind: "official",
      },
      isStale: false,
    },
  },
  oceanicNinoIndex: { status: "available", data: latestOni(2.73) },
};

function oniTile() {
  return screen.getByRole("article", { name: "Índice ONI (Pacífico central)" });
}

describe("OceanKeyFigureTiles", () => {
  it("shows the Niño 1+2 anomaly of the latest week, without Niño 3.4", () => {
    render(<OceanKeyFigureTiles oceanKeyFigures={AVAILABLE} />);

    const coastalTile = screen.getByRole("article", { name: "Niño 1+2" });
    expect(coastalTile).toHaveTextContent("+6,4 °C");
    expect(coastalTile).toHaveTextContent("Semana centrada en el 9 dic 2026");
    expect(coastalTile).toHaveTextContent("+1,0 °C en 4 semanas (desde el 11 nov 2026)");
    expect(screen.queryByRole("article", { name: "Niño 3.4" })).not.toBeInTheDocument();
  });

  it("shows the ONI of the latest season and the past peaks it exceeds", () => {
    render(<OceanKeyFigureTiles oceanKeyFigures={AVAILABLE} />);

    expect(oniTile()).toHaveTextContent("+2,73 °C");
    expect(oniTile()).toHaveTextContent("Trimestre set – nov 2026.");
    expect(oniTile()).toHaveTextContent("Supera los picos de 1997-98 (+2,37) y 2015-16 (+2,59).");
    expect(oniTile()).toHaveTextContent("Fuente: NOAA CPC · 30 nov 2026 · Dato oficial");
  });

  it("names the strength of the ONI with the usual NOAA categories", () => {
    render(<OceanKeyFigureTiles oceanKeyFigures={AVAILABLE} />);

    expect(oniTile()).toHaveTextContent("Muy fuerte");
    expect(oniTile()).toHaveTextContent("Categorías usuales de NOAA: muy fuerte desde +2,0 °C.");
  });

  it("says which past peak it does not reach yet", () => {
    render(
      <OceanKeyFigureTiles
        oceanKeyFigures={{
          ...AVAILABLE,
          oceanicNinoIndex: { status: "available", data: latestOni(2.5) },
        }}
      />,
    );

    expect(oniTile()).toHaveTextContent(
      "Supera el pico de 1997-98 (+2,37) y está por debajo del de 2015-16 (+2,59).",
    );
  });

  it("says when it is below every past peak", () => {
    render(
      <OceanKeyFigureTiles
        oceanKeyFigures={{
          ...AVAILABLE,
          oceanicNinoIndex: { status: "available", data: latestOni(0.4) },
        }}
      />,
    );

    expect(oniTile()).toHaveTextContent(
      "Está por debajo de los picos de 1997-98 (+2,37) y 2015-16 (+2,59).",
    );
  });

  it("says each figure could not be obtained when its source fails", () => {
    render(
      <OceanKeyFigureTiles
        oceanKeyFigures={{
          latestAnomalies: { status: "unavailable" },
          oceanicNinoIndex: { status: "unavailable" },
        }}
      />,
    );

    expect(screen.getByRole("region", { name: "Niño 1+2" })).toHaveTextContent(
      "No pudimos obtener los datos de NOAA.",
    );
    expect(screen.getByRole("region", { name: "Índice ONI (Pacífico central)" })).toHaveTextContent(
      "No pudimos obtener los datos de NOAA.",
    );
  });
});
