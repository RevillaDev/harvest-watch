import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { EnfenStatus } from "../../../application/use-cases/get-enfen-status";
import type { ScreenBlock } from "../../../application/use-cases/get-el-nino-today";
import type { LatestOceanAnomalies } from "../../../application/use-cases/get-latest-ocean-anomalies";
import { ElNinoKeyFigures } from "./ElNinoKeyFigures";

const LATEST_WEEK = { year: 2026, month: 12, day: 2 };

const LATEST_NOAA_WEEK: LatestOceanAnomalies = {
  regions: [
    {
      region: "nino-1-2",
      weekCenter: LATEST_WEEK,
      anomalyCelsius: 6.4,
      changeFromPreviousWeekCelsius: 0.5,
      changeFromFourWeeksAgo: null,
    },
    {
      region: "nino-3-4",
      weekCenter: LATEST_WEEK,
      anomalyCelsius: 3.5,
      changeFromPreviousWeekCelsius: -0.2,
      changeFromFourWeeksAgo: null,
    },
  ],
  provenance: {
    source: "NOAA CPC",
    observedAt: LATEST_WEEK,
    retrievedAt: { year: 2026, month: 12, day: 13 },
    kind: "official",
  },
  isStale: false,
};

const RECORDED_ALERT: EnfenStatus = {
  status: "recorded",
  communique: {
    number: 21,
    year: 2026,
    publishedOn: { year: 2026, month: 11, day: 30 },
    alertStatus: "alerta-el-nino-costero",
    magnitudeOutlook: [
      {
        from: { year: 2026, month: 12 },
        until: { year: 2027, month: 2 },
        magnitude: "extraordinaria",
      },
      { from: { year: 2027, month: 3 }, until: { year: 2027, month: 5 }, magnitude: "fuerte" },
    ],
    nextCommuniqueOn: { year: 2026, month: 12, day: 14 },
    documentUrl: "https://enfen.imarpe.gob.pe/download/comunicado-oficial-enfen-n-21-2026-2/",
  },
  provenance: {
    source: "ENFEN, Comunicado Oficial N.° 21-2026",
    observedAt: { year: 2026, month: 11, day: 30 },
    retrievedAt: { year: 2026, month: 12, day: 13 },
    kind: "official",
  },
  currentMagnitude: { magnitude: "extraordinaria", until: { year: 2027, month: 2 } },
  expectedEnd: { year: 2027, month: 5 },
  isPossiblyOutdated: false,
};

function available<Data>(data: Data): ScreenBlock<Data> {
  return { status: "available", data };
}

function renderFigures({
  enfenStatus = available(RECORDED_ALERT),
  latestAnomalies = available(LATEST_NOAA_WEEK),
}: {
  enfenStatus?: ScreenBlock<EnfenStatus>;
  latestAnomalies?: ScreenBlock<LatestOceanAnomalies>;
} = {}) {
  render(<ElNinoKeyFigures enfenStatus={enfenStatus} latestAnomalies={latestAnomalies} />);
  return screen.getByRole("region", { name: "Indicadores clave" });
}

function tile(name: string) {
  return screen.getByRole("article", { name });
}

describe("ElNinoKeyFigures", () => {
  it("shows the official status first, then the two Niño regions and the expected duration", () => {
    const figures = renderFigures();

    expect(
      within(figures)
        .getAllByRole("article")
        .map((article) => within(article).getByRole("heading").textContent),
    ).toEqual(["Estado oficial del ENFEN", "Niño 1+2", "Niño 3.4", "Duración prevista"]);
  });

  describe("official ENFEN status", () => {
    it("states the status, the event and its current magnitude in words", () => {
      renderFigures();

      const status = tile("Estado oficial del ENFEN");
      expect(within(status).getByText("Alerta")).toBeInTheDocument();
      expect(status).toHaveTextContent(
        "El Niño Costero: magnitud extraordinaria hasta febrero 2027.",
      );
      expect(within(status).getByText("Extraordinaria")).toBeInTheDocument();
    });

    it("gives the next communiqué and the source", () => {
      renderFigures();

      const status = tile("Estado oficial del ENFEN");
      expect(status).toHaveTextContent("Próximo comunicado: 14 dic 2026");
      expect(status).toHaveTextContent(
        "Fuente: ENFEN, Comunicado Oficial N.° 21-2026 · 30 nov 2026 · Dato oficial",
      );
    });

    it("warns that a newer communiqué may exist once its date has passed", () => {
      renderFigures({ enfenStatus: available({ ...RECORDED_ALERT, isPossiblyOutdated: true }) });

      expect(within(tile("Estado oficial del ENFEN")).getByRole("status")).toHaveTextContent(
        "Puede haber un comunicado más reciente: el ENFEN lo anunció para el 14 dic 2026.",
      );
    });

    it("leaves the magnitude out when the outlook does not cover this month", () => {
      renderFigures({ enfenStatus: available({ ...RECORDED_ALERT, currentMagnitude: null }) });

      const status = tile("Estado oficial del ENFEN");
      expect(status).toHaveTextContent("El Niño Costero.");
      expect(status).not.toHaveTextContent("magnitud");
    });

    it("says when no communiqué has been recorded yet, without an expected duration", () => {
      renderFigures({ enfenStatus: available({ status: "not-recorded" }) });

      expect(tile("Estado oficial del ENFEN")).toHaveTextContent(
        "Todavía no se ha registrado un comunicado del ENFEN.",
      );
      expect(screen.queryByRole("article", { name: "Duración prevista" })).not.toBeInTheDocument();
    });

    it("says when the record could not be read", () => {
      renderFigures({ enfenStatus: { status: "unavailable" } });

      expect(tile("Estado oficial del ENFEN")).toHaveTextContent(
        "No pudimos leer el último comunicado registrado del ENFEN.",
      );
    });
  });

  describe("Niño regions", () => {
    it("shows the latest anomaly with its sign, unit, weekly change and week", () => {
      renderFigures();

      const nino12 = tile("Niño 1+2");
      expect(within(nino12).getByText("+6,4 °C")).toBeInTheDocument();
      expect(nino12).toHaveTextContent("+0,5 °C frente a la semana anterior");
      expect(nino12).toHaveTextContent("Semana centrada en el 2 dic 2026");
      expect(nino12).toHaveTextContent("Fuente: NOAA CPC · 2 dic 2026 · Dato oficial");
      expect(within(tile("Niño 3.4")).getByText("+3,5 °C")).toBeInTheDocument();
      expect(tile("Niño 3.4")).toHaveTextContent("−0,2 °C frente a la semana anterior");
      expect(tile("Niño 3.4")).toHaveTextContent("Sin dato de hace 4 semanas");
    });

    it("says when there is no reading for the previous week", () => {
      renderFigures({
        latestAnomalies: available({
          ...LATEST_NOAA_WEEK,
          regions: [{ ...LATEST_NOAA_WEEK.regions[0], changeFromPreviousWeekCelsius: null }],
        }),
      });

      expect(tile("Niño 1+2")).toHaveTextContent("Sin dato de la semana anterior");
    });

    it("warns when NOAA has not published a newer week", () => {
      const figures = renderFigures({
        latestAnomalies: available({ ...LATEST_NOAA_WEEK, isStale: true }),
      });

      expect(within(figures).getByRole("status")).toHaveTextContent(
        "NOAA no ha publicado datos nuevos desde la semana del 2 dic 2026.",
      );
    });

    it("says NOAA could not be reached, apart from the official status", () => {
      const figures = renderFigures({ latestAnomalies: { status: "unavailable" } });

      expect(figures).toHaveTextContent(
        "No pudimos obtener los datos de NOAA. Vuelve a intentarlo en unos minutos.",
      );
      expect(tile("Estado oficial del ENFEN")).toBeInTheDocument();
    });
  });

  describe("expected duration", () => {
    it("gives the last month of the ENFEN magnitude outlook", () => {
      renderFigures();

      const duration = tile("Duración prevista");
      expect(within(duration).getByText("may 2027")).toBeInTheDocument();
      expect(duration).toHaveTextContent("Último mes del pronóstico de magnitud del ENFEN.");
      expect(duration).toHaveTextContent("Fuente: ENFEN, Comunicado Oficial N.° 21-2026");
    });

    it("is left out when the communiqué has no outlook", () => {
      renderFigures({ enfenStatus: available({ ...RECORDED_ALERT, expectedEnd: null }) });

      expect(screen.queryByRole("article", { name: "Duración prevista" })).not.toBeInTheDocument();
    });
  });
});
