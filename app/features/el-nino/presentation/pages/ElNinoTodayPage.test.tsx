import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { ElNinoToday } from "../../application/use-cases/get-el-nino-today";
import { ElNinoTodayPage } from "./ElNinoTodayPage";

const LATEST_WEEK = { year: 2026, month: 12, day: 2 };

const NOAA_PROVENANCE = {
  source: "NOAA CPC",
  observedAt: LATEST_WEEK,
  retrievedAt: { year: 2026, month: 12, day: 13 },
  kind: "official",
} as const;

const EVERY_BLOCK_AVAILABLE: ElNinoToday = {
  year: 2026,
  latestAnomalies: {
    status: "available",
    data: {
      regions: [
        {
          region: "nino-1-2",
          weekCenter: LATEST_WEEK,
          anomalyCelsius: 6.4,
          changeFromPreviousWeekCelsius: 0.5,
          changeFromFourWeeksAgo: null,
        },
      ],
      provenance: NOAA_PROVENANCE,
      isStale: false,
    },
  },
  weeklySeries: {
    status: "available",
    data: {
      series: [
        { region: "nino-1-2", points: [{ weekCenter: LATEST_WEEK, anomalyCelsius: 6.4 }] },
        { region: "nino-3-4", points: [{ weekCenter: LATEST_WEEK, anomalyCelsius: 3.5 }] },
      ],
      provenance: NOAA_PROVENANCE,
    },
  },
  strongestEvents: {
    status: "available",
    data: {
      events: [
        {
          firstSeason: { season: "MAM", year: 2026, anomalyCelsius: 0.46 },
          lastSeason: { season: "SON", year: 2026, anomalyCelsius: 2.73 },
          peakSeason: { season: "SON", year: 2026, anomalyCelsius: 2.73 },
          isOngoing: true,
        },
      ],
      provenance: { ...NOAA_PROVENANCE, kind: "calculated" },
    },
  },
  enfenStatus: { status: "available", data: { status: "not-recorded" } },
  rainRiskScenarios: {
    status: "available",
    data: {
      validToday: [],
      upcoming: [],
      provenance: {
        source: "CENEPRED, SIGRID",
        observedAt: { year: 2026, month: 12, day: 15 },
        retrievedAt: { year: 2026, month: 12, day: 13 },
        kind: "official",
      },
    },
  },
};

function regionHeading(region: HTMLElement) {
  return document.getElementById(region.getAttribute("aria-labelledby") ?? "")?.textContent;
}

const UNAVAILABLE_MESSAGE =
  "No pudimos obtener los datos de NOAA. Vuelve a intentarlo en unos minutos.";

describe("ElNinoTodayPage", () => {
  it("shows every block when NOAA answered", () => {
    render(<ElNinoTodayPage elNinoToday={EVERY_BLOCK_AVAILABLE} />);

    expect(screen.getByRole("article", { name: "Niño 1+2" })).toBeInTheDocument();
    expect(screen.getByRole("img")).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Eventos de El Niño" })).toBeInTheDocument();
    expect(screen.getByRole("article", { name: "Estado oficial del ENFEN" })).toBeInTheDocument();
    expect(screen.queryByText(UNAVAILABLE_MESSAGE)).not.toBeInTheDocument();
  });

  it("opens with the key figures, then the zones at risk, then the NOAA charts", () => {
    render(<ElNinoTodayPage elNinoToday={EVERY_BLOCK_AVAILABLE} />);

    const regionNames = screen
      .getAllByRole("region")
      .map((region) => region.getAttribute("aria-label") ?? regionHeading(region));
    expect(regionNames.slice(0, 3)).toEqual([
      "Indicadores clave",
      "Zonas en riesgo por lluvias según CENEPRED",
      "Anomalía semanal en 2026",
    ]);
  });

  it("says the CENEPRED scenarios could not be obtained, apart from the other blocks", () => {
    render(
      <ElNinoTodayPage
        elNinoToday={{ ...EVERY_BLOCK_AVAILABLE, rainRiskScenarios: { status: "unavailable" } }}
      />,
    );

    expect(
      screen.getByRole("region", { name: "Zonas en riesgo por lluvias según CENEPRED" }),
    ).toHaveTextContent(
      "No pudimos obtener los escenarios de CENEPRED. Vuelve a intentarlo en unos minutos.",
    );
    expect(screen.getByRole("article", { name: "Niño 1+2" })).toBeInTheDocument();
  });

  it("says the ENFEN record could not be read, apart from the NOAA notices", () => {
    render(
      <ElNinoTodayPage
        elNinoToday={{ ...EVERY_BLOCK_AVAILABLE, enfenStatus: { status: "unavailable" } }}
      />,
    );

    expect(screen.getByRole("article", { name: "Estado oficial del ENFEN" })).toHaveTextContent(
      "No pudimos leer el último comunicado registrado del ENFEN.",
    );
  });

  it("names the block that could not be read and keeps the others", () => {
    render(
      <ElNinoTodayPage
        elNinoToday={{ ...EVERY_BLOCK_AVAILABLE, weeklySeries: { status: "unavailable" } }}
      />,
    );

    const weeklyBlock = screen.getByRole("region", { name: "Anomalía semanal en 2026" });
    expect(weeklyBlock).toHaveTextContent(UNAVAILABLE_MESSAGE);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.getByRole("article", { name: "Niño 1+2" })).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Eventos de El Niño" })).toBeInTheDocument();
  });

  it("shows a notice for each block when NOAA did not answer at all", () => {
    render(
      <ElNinoTodayPage
        elNinoToday={{
          year: 2026,
          latestAnomalies: { status: "unavailable" },
          weeklySeries: { status: "unavailable" },
          strongestEvents: { status: "unavailable" },
          enfenStatus: { status: "unavailable" },
          rainRiskScenarios: { status: "unavailable" },
        }}
      />,
    );

    for (const blockName of [
      "Anomalía de la última semana",
      "Anomalía semanal en 2026",
      "Picos de El Niño según el ONI",
    ]) {
      expect(
        within(screen.getByRole("region", { name: blockName })).getByText(UNAVAILABLE_MESSAGE),
      ).toBeInTheDocument();
    }
  });

  it("states in the headline how much warmer than normal the sea off Peru is", () => {
    render(<ElNinoTodayPage elNinoToday={EVERY_BLOCK_AVAILABLE} />);

    expect(screen.getByText("El Niño hoy · Pacífico y costa peruana")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "El mar frente al Perú está 6,4 °C más caliente de lo normal",
      }),
    ).toBeInTheDocument();
  });

  it("says colder than normal when the Niño 1+2 anomaly is negative", () => {
    if (EVERY_BLOCK_AVAILABLE.latestAnomalies.status !== "available") throw new Error();
    const [nino12] = EVERY_BLOCK_AVAILABLE.latestAnomalies.data.regions;
    render(
      <ElNinoTodayPage
        elNinoToday={{
          ...EVERY_BLOCK_AVAILABLE,
          latestAnomalies: {
            status: "available",
            data: {
              ...EVERY_BLOCK_AVAILABLE.latestAnomalies.data,
              regions: [{ ...nino12, anomalyCelsius: -1.25 }],
            },
          },
        }}
      />,
    );

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "El mar frente al Perú está 1,3 °C más frío de lo normal",
      }),
    ).toBeInTheDocument();
  });

  it("keeps the fixed title when NOAA did not answer", () => {
    render(
      <ElNinoTodayPage
        elNinoToday={{ ...EVERY_BLOCK_AVAILABLE, latestAnomalies: { status: "unavailable" } }}
      />,
    );

    expect(screen.getByRole("heading", { level: 1, name: "El Niño hoy" })).toBeInTheDocument();
  });
});
