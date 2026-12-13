import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SourceTag } from "./SourceTag";

describe("SourceTag", () => {
  it("states the source, the date of the data and that it is official", () => {
    render(<SourceTag source="NOAA CPC" dateLabel="2 dic 2026" kind="official" />);

    expect(screen.getByText(/NOAA CPC/)).toHaveTextContent(
      "Fuente: NOAA CPC · 2 dic 2026 · Dato oficial",
    );
  });

  it("warns that model data is an estimate", () => {
    render(<SourceTag source="Open-Meteo" dateLabel="13 dic 2026" kind="model" />);

    expect(screen.getByText(/Open-Meteo/)).toHaveTextContent(
      "Fuente: Open-Meteo · 13 dic 2026 · Modelo (estimación)",
    );
  });

  it("says when Harvest Watch calculated the figure from the source", () => {
    render(<SourceTag source="NOAA CPC" dateLabel="30 nov 2026" kind="calculated" />);

    expect(screen.getByText(/NOAA CPC/)).toHaveTextContent(
      "Fuente: NOAA CPC · 30 nov 2026 · Calculado por Harvest Watch",
    );
  });
});
