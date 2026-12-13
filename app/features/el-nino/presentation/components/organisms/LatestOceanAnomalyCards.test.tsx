import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { LatestOceanAnomalies } from "../../../application/use-cases/get-latest-ocean-anomalies";
import { LatestOceanAnomalyCards } from "./LatestOceanAnomalyCards";

const LATEST_WEEK = { year: 2026, month: 12, day: 2 };

const LATEST_NOAA_WEEK: LatestOceanAnomalies = {
  regions: [
    {
      region: "nino-1-2",
      weekCenter: LATEST_WEEK,
      anomalyCelsius: 6.4,
      changeFromPreviousWeekCelsius: 0.5,
    },
    {
      region: "nino-3-4",
      weekCenter: LATEST_WEEK,
      anomalyCelsius: 3.5,
      changeFromPreviousWeekCelsius: -0.2,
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

function cardFor(regionName: string) {
  return screen.getByRole("article", { name: regionName });
}

describe("LatestOceanAnomalyCards", () => {
  it("shows the latest anomaly of each Niño region with its sign and unit", () => {
    render(<LatestOceanAnomalyCards latestAnomalies={LATEST_NOAA_WEEK} />);

    expect(within(cardFor("Niño 1+2")).getByText("+6,4 °C")).toBeInTheDocument();
    expect(within(cardFor("Niño 3.4")).getByText("+3,5 °C")).toBeInTheDocument();
  });

  it("states the change from the previous week in words, not only with color", () => {
    render(<LatestOceanAnomalyCards latestAnomalies={LATEST_NOAA_WEEK} />);

    expect(
      within(cardFor("Niño 1+2")).getByText("+0,5 °C frente a la semana anterior"),
    ).toBeInTheDocument();
    expect(
      within(cardFor("Niño 3.4")).getByText("−0,2 °C frente a la semana anterior"),
    ).toBeInTheDocument();
  });

  it("says when there is no reading for the previous week", () => {
    const withoutPreviousWeek: LatestOceanAnomalies = {
      ...LATEST_NOAA_WEEK,
      regions: [{ ...LATEST_NOAA_WEEK.regions[0], changeFromPreviousWeekCelsius: null }],
    };

    render(<LatestOceanAnomalyCards latestAnomalies={withoutPreviousWeek} />);

    expect(
      within(cardFor("Niño 1+2")).getByText("Sin dato de la semana anterior"),
    ).toBeInTheDocument();
  });

  it("names the week the figures describe and their source", () => {
    render(<LatestOceanAnomalyCards latestAnomalies={LATEST_NOAA_WEEK} />);

    expect(within(cardFor("Niño 1+2")).getByText("Semana centrada en el 2 dic 2026")).toBeVisible();
    expect(screen.getByText("Fuente: NOAA CPC · 2 dic 2026 · Dato oficial")).toBeInTheDocument();
  });

  it("warns when NOAA has not published a newer week", () => {
    render(<LatestOceanAnomalyCards latestAnomalies={{ ...LATEST_NOAA_WEEK, isStale: true }} />);

    expect(screen.getByRole("status")).toHaveTextContent(
      "NOAA no ha publicado datos nuevos desde la semana del 2 dic 2026.",
    );
  });

  it("shows no warning while the data is current", () => {
    render(<LatestOceanAnomalyCards latestAnomalies={LATEST_NOAA_WEEK} />);

    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
