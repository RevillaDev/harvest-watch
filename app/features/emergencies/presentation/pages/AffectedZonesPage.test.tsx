import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AFFECTED_ZONES_2026_I } from "../affected-zones.fixture";
import { AffectedZonesPage } from "./AffectedZonesPage";

const SOURCE_LINE =
  "Fuente: INDECI, datos abiertos · 1 ene – 30 jun 2026 · Calculado por Harvest Watch";

function renderPage() {
  render(
    <AffectedZonesPage affectedZones={{ status: "available", data: AFFECTED_ZONES_2026_I }} />,
  );
}

function tile(name: string) {
  return screen.getByRole("article", { name });
}

describe("AffectedZonesPage", () => {
  it("says until which day INDECI's open data goes", () => {
    renderPage();

    expect(screen.getByRole("heading", { level: 1, name: "Zonas afectadas" })).toBeVisible();
    expect(screen.getByRole("note")).toHaveTextContent(
      "Los datos abiertos de INDECI llegan hasta el 30 jun 2026. Las emergencias de la temporada de lluvias actual todavía no están en esta fuente.",
    );
  });

  it("shows the national totals with thousands separated, each with its source", () => {
    renderPage();

    expect(within(tile("Emergencias registradas")).getByText("9 352")).toBeInTheDocument();
    expect(within(tile("Hectáreas de cultivo dañadas")).getByText("62 433 ha")).toBeInTheDocument();
    expect(within(tile("Personas damnificadas")).getByText("59 987")).toBeInTheDocument();
    expect(within(tile("Fallecidos")).getByText("94")).toBeInTheDocument();
    expect(tile("Fallecidos")).toHaveTextContent(SOURCE_LINE);
  });

  it("counts the emergencies of each month", () => {
    renderPage();

    expect(
      within(screen.getByRole("list", { name: "Emergencias por mes" }))
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual(["Enero1\u00a0848", "Febrero2\u00a0498", "Marzo2\u00a0629"]);
  });

  it("lists the main hazards", () => {
    renderPage();

    expect(
      within(screen.getByRole("list", { name: "Principales peligros" }))
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual(["Lluvias intensas5\u00a0510", "Incendios urbanos904"]);
  });

  it("shows the damage of the most affected regions in a table", () => {
    renderPage();

    const table = screen.getByRole("table", { name: "Daños por región" });
    expect(
      within(table)
        .getAllByRole("columnheader")
        .map((header) => header.textContent),
    ).toEqual([
      "Región",
      "Emergencias",
      "Por lluvias intensas",
      "Afectados",
      "Damnificados",
      "Ha destruidas",
      "Ha dañadas",
      "Vías dañadas (km)",
    ]);
    const cusco = within(table).getByRole("row", { name: /Cusco/ });
    expect(
      within(cusco)
        .getAllByRole("cell")
        .map((cell) => cell.textContent),
    ).toEqual(["774", "446", "85\u00a0707", "4\u00a0795", "2\u00a0039", "11\u00a0754", "143,9"]);
    expect(screen.getByRole("region", { name: "Daños por región" })).toHaveTextContent(
      "Las 2 regiones con más hectáreas de cultivo dañadas, de 26 con emergencias.",
    );
  });

  it("says the totals could not be obtained when INDECI fails", () => {
    render(<AffectedZonesPage affectedZones={{ status: "unavailable" }} />);

    expect(
      screen.getByRole("region", { name: "Emergencias registradas por INDECI" }),
    ).toHaveTextContent(
      "No pudimos obtener los datos abiertos de INDECI. Vuelve a intentarlo en unos minutos.",
    );
  });
});
