import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { WeeklyOceanAnomalySeries } from "../../../application/use-cases/get-weekly-ocean-anomaly-series";
import { WeeklyAnomalyChart } from "./WeeklyAnomalyChart";

const FIRST_WEEK = { year: 2026, month: 1, day: 7 };
const PREVIOUS_WEEK = { year: 2026, month: 11, day: 25 };
const LATEST_WEEK = { year: 2026, month: 12, day: 2 };

const NOAA_WEEKS_OF_2026: WeeklyOceanAnomalySeries = {
  series: [
    {
      region: "nino-1-2",
      points: [
        { weekCenter: FIRST_WEEK, anomalyCelsius: -0.6 },
        { weekCenter: PREVIOUS_WEEK, anomalyCelsius: 5.9 },
        { weekCenter: LATEST_WEEK, anomalyCelsius: 6.4 },
      ],
    },
    {
      region: "nino-3-4",
      points: [
        { weekCenter: FIRST_WEEK, anomalyCelsius: -0.7 },
        { weekCenter: PREVIOUS_WEEK, anomalyCelsius: 3.4 },
        { weekCenter: LATEST_WEEK, anomalyCelsius: 3.5 },
      ],
    },
  ],
  provenance: {
    source: "NOAA CPC",
    observedAt: LATEST_WEEK,
    retrievedAt: { year: 2026, month: 12, day: 13 },
    kind: "official",
  },
};

const NO_WEEKS_YET: WeeklyOceanAnomalySeries = {
  ...NOAA_WEEKS_OF_2026,
  series: [
    { region: "nino-1-2", points: [] },
    { region: "nino-3-4", points: [] },
  ],
};

describe("WeeklyAnomalyChart", () => {
  it("titles the chart with the year it shows", () => {
    render(<WeeklyAnomalyChart year={2026} weeklySeries={NOAA_WEEKS_OF_2026} />);

    expect(screen.getByRole("heading", { name: "Anomalía semanal en 2026" })).toBeInTheDocument();
  });

  it("describes how each region changed through the year for screen readers", () => {
    render(<WeeklyAnomalyChart year={2026} weeklySeries={NOAA_WEEKS_OF_2026} />);

    expect(screen.getByRole("img")).toHaveAccessibleName(
      "Niño 1+2 pasó de −0,6 °C (7 ene 2026) a +6,4 °C (2 dic 2026). " +
        "Niño 3.4 pasó de −0,7 °C (7 ene 2026) a +3,5 °C (2 dic 2026).",
    );
  });

  it("names every line in a legend", () => {
    render(<WeeklyAnomalyChart year={2026} weeklySeries={NOAA_WEEKS_OF_2026} />);

    const legend = screen.getByRole("list", { name: "Leyenda" });
    expect(
      within(legend)
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual(["Niño 1+2", "Niño 3.4"]);
  });

  it("offers every weekly value in a table", () => {
    render(<WeeklyAnomalyChart year={2026} weeklySeries={NOAA_WEEKS_OF_2026} />);

    fireEvent.click(screen.getByText("Ver los datos en tabla"));

    const table = screen.getByRole("table", { name: "Anomalía semanal en 2026, en °C" });
    expect(
      within(table)
        .getAllByRole("columnheader")
        .map((header) => header.textContent),
    ).toEqual(["Semana", "Niño 1+2", "Niño 3.4"]);
    expect(within(table).getByRole("row", { name: "2 dic 2026 +6,4 +3,5" })).toBeInTheDocument();
    expect(within(table).getByRole("row", { name: "7 ene 2026 −0,6 −0,7" })).toBeInTheDocument();
  });

  it("states the source, the period shown and the data kind", () => {
    render(<WeeklyAnomalyChart year={2026} weeklySeries={NOAA_WEEKS_OF_2026} />);

    expect(
      screen.getByText("Fuente: NOAA CPC · 7 ene – 2 dic 2026 · Dato oficial"),
    ).toBeInTheDocument();
  });

  it("says so when NOAA has not published any week of the year yet", () => {
    render(<WeeklyAnomalyChart year={2027} weeklySeries={NO_WEEKS_YET} />);

    expect(screen.getByText("NOAA todavía no publica semanas de 2027.")).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });
});
