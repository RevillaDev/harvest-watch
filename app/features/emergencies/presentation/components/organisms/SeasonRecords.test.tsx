import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CurrentSeasonEmergencies } from "./CurrentSeasonEmergencies";
import { RiverAlerts } from "./RiverAlerts";

describe("CurrentSeasonEmergencies", () => {
  it("shows the latest COEN report of the rainy season", () => {
    render(
      <CurrentSeasonEmergencies
        currentSeason={{
          status: "available",
          data: {
            report: {
              reportName: "Reporte N.° 2",
              publishedOn: { year: 2026, month: 12, day: 13 },
              seasonStartedOn: { year: 2026, month: 9, day: 1 },
              emergencies: 812,
              affectedPeople: 45210,
              homelessPeople: 3120,
              deaths: 14,
              cropHectaresAffected: 9020.5,
              cropHectaresLost: 1210,
              documentUrl: "https://example.gob.pe/reporte-2.pdf",
            },
            provenance: {
              source: "COEN, Reporte N.° 2",
              observedAt: { year: 2026, month: 12, day: 13 },
              retrievedAt: { year: 2026, month: 12, day: 14 },
              kind: "official",
            },
          },
        }}
      />,
    );

    const section = screen.getByRole("region", { name: "Temporada de lluvias actual" });
    expect(section).toHaveTextContent("Desde el 1 set 2026, según el último reporte del COEN.");
    expect(section).toHaveTextContent("812 emergencias");
    expect(section).toHaveTextContent("45 210 personas afectadas");
    expect(section).toHaveTextContent("9 021 ha de cultivo afectadas, 1 210 perdidas");
    expect(section).toHaveTextContent("Fuente: COEN, Reporte N.° 2 · 13 dic 2026 · Dato oficial");
    expect(within(section).getByRole("link", { name: "Ver reporte" })).toHaveAttribute(
      "href",
      "https://example.gob.pe/reporte-2.pdf",
    );
  });

  it("says the COEN source is pending while nothing is recorded", () => {
    render(<CurrentSeasonEmergencies currentSeason={{ status: "not-recorded" }} />);

    const section = screen.getByRole("region", { name: "Temporada de lluvias actual" });
    expect(section).toHaveTextContent("Fuente por integrar");
    expect(section).toHaveTextContent(
      "Las emergencias de la temporada actual se agregarán con los reportes del COEN. Los datos abiertos de INDECI llegan hasta el 30 de junio de 2026.",
    );
  });
});

describe("RiverAlerts", () => {
  it("lists the rivers in alert with their level, as text and icon", () => {
    render(
      <RiverAlerts
        riverAlerts={{
          status: "available",
          data: {
            alerts: [
              {
                riverName: "Piura",
                stationName: "Puente Sánchez Cerro",
                departmentCode: "20",
                alertLevel: "red",
                levelMeters: null,
                flowCubicMetersPerSecond: 1450,
              },
            ],
            documentUrl: "https://example.gob.pe/phisis",
            provenance: {
              source: "SENAMHI, Phisis",
              observedAt: { year: 2026, month: 12, day: 14 },
              retrievedAt: { year: 2026, month: 12, day: 14 },
              kind: "official",
            },
          },
        }}
      />,
    );

    const section = screen.getByRole("region", { name: "Ríos en alerta" });
    const items = within(section).getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("Río Piura");
    expect(items[0]).toHaveTextContent("Estación Puente Sánchez Cerro");
    expect(items[0]).toHaveTextContent("Alerta roja");
    expect(items[0]).toHaveTextContent("Caudal 1 450 m³/s");
    expect(section).toHaveTextContent("Fuente: SENAMHI, Phisis · 14 dic 2026 · Dato oficial");
  });

  it("says the Phisis source is pending while nothing is recorded", () => {
    render(<RiverAlerts riverAlerts={{ status: "not-recorded" }} />);

    const section = screen.getByRole("region", { name: "Ríos en alerta" });
    expect(section).toHaveTextContent("Fuente por integrar");
    expect(section).toHaveTextContent(
      "Nivel y caudal de los ríos con umbrales amarillo, naranja y rojo. Se integrará desde la plataforma Phisis de SENAMHI.",
    );
  });
});
