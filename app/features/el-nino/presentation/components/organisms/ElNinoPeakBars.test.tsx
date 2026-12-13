import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { StrongestElNinoEvents } from "../../../application/use-cases/get-strongest-el-nino-events";
import { ElNinoPeakBars } from "./ElNinoPeakBars";

const STRONGEST_EVENTS_IN_NOAA_ONI: StrongestElNinoEvents = {
  events: [
    {
      firstSeason: { season: "AMJ", year: 1982, anomalyCelsius: 0.65 },
      lastSeason: { season: "MJJ", year: 1983, anomalyCelsius: 0.62 },
      peakSeason: { season: "DJF", year: 1983, anomalyCelsius: 2.14 },
      isOngoing: false,
    },
    {
      firstSeason: { season: "SON", year: 2014, anomalyCelsius: 0.51 },
      lastSeason: { season: "AMJ", year: 2016, anomalyCelsius: 0.57 },
      peakSeason: { season: "NDJ", year: 2015, anomalyCelsius: 2.59 },
      isOngoing: false,
    },
    {
      firstSeason: { season: "MAM", year: 2026, anomalyCelsius: 0.46 },
      lastSeason: { season: "SON", year: 2026, anomalyCelsius: 2.73 },
      peakSeason: { season: "SON", year: 2026, anomalyCelsius: 2.73 },
      isOngoing: true,
    },
  ],
  provenance: {
    source: "NOAA CPC",
    observedAt: { year: 2026, month: 11, day: 30 },
    retrievedAt: { year: 2026, month: 12, day: 13 },
    kind: "calculated",
  },
};

function renderPeakBars() {
  render(<ElNinoPeakBars strongestEvents={STRONGEST_EVENTS_IN_NOAA_ONI} />);
  return within(screen.getByRole("list", { name: "Eventos de El Niño" })).getAllByRole("listitem");
}

describe("ElNinoPeakBars", () => {
  it("titles the comparison with the index it uses", () => {
    renderPeakBars();

    expect(
      screen.getByRole("heading", { name: "Picos de El Niño según el ONI" }),
    ).toBeInTheDocument();
  });

  it("lists the events in chronological order, named by the years they span", () => {
    const events = renderPeakBars();

    expect(events.map((event) => within(event).getByRole("heading").textContent)).toEqual([
      "1982-83",
      "2014-16",
      "2026",
    ]);
  });

  it("gives each past event its peak, the months of the peak and its duration in months", () => {
    const [event1982] = renderPeakBars();

    expect(event1982).toHaveTextContent("+2,1 °C");
    expect(event1982).toHaveTextContent("Pico: dic 1982 – feb 1983");
    expect(event1982).toHaveTextContent("Duración: abr 1982 – jul 1983");
  });

  it("marks the ongoing event in words and calls its peak provisional", () => {
    const ongoingEvent = renderPeakBars().at(-1);

    expect(ongoingEvent).toHaveTextContent("En curso");
    expect(ongoingEvent).toHaveTextContent("+2,7 °C");
    expect(ongoingEvent).toHaveTextContent("Pico hasta ahora: set – nov 2026");
    expect(ongoingEvent).toHaveTextContent("Desde mar 2026");
  });

  it("explains how an El Niño event is defined", () => {
    renderPeakBars();

    expect(
      screen.getByText(
        "ONI: promedio de 3 meses de la anomalía en Niño 3.4. Hay El Niño cuando llega a +0,5 °C durante 5 periodos seguidos.",
      ),
    ).toBeInTheDocument();
  });

  it("states that Harvest Watch calculated the events from NOAA's ONI", () => {
    renderPeakBars();

    expect(
      screen.getByText("Fuente: NOAA CPC · 30 nov 2026 · Calculado por Harvest Watch"),
    ).toBeInTheDocument();
  });
});
