import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { RainRiskScenarios } from "../../../application/use-cases/get-rain-risk-scenarios";
import { RainRiskScenariosCard } from "./RainRiskScenariosCard";

const SCENARIOS: RainRiskScenarios = {
  validToday: [
    {
      id: "1158",
      scope: "COSTA NORTE Y SIERRA NORTE Y CENTRO",
      validFrom: { year: 2026, month: 12, day: 12 },
      validUntil: { year: 2026, month: 12, day: 14 },
      documentUrl: "https://sigrid.cenepred.gob.pe/sigridv3/documento/23793/descargar",
    },
    {
      id: "1159",
      scope: "COSTA CENTRO Y SUR",
      validFrom: { year: 2026, month: 11, day: 30 },
      validUntil: { year: 2026, month: 12, day: 2 },
      documentUrl: "https://sigrid.cenepred.gob.pe/sigridv3/documento/23794/descargar",
    },
  ],
  upcoming: [
    {
      id: "1160",
      scope: "COSTA Y SIERRA NORTE Y CENTRO",
      validFrom: { year: 2026, month: 12, day: 31 },
      validUntil: { year: 2027, month: 1, day: 2 },
      documentUrl: "https://sigrid.cenepred.gob.pe/sigridv3/documento/23796/descargar",
    },
  ],
  provenance: {
    source: "CENEPRED, SIGRID",
    observedAt: { year: 2026, month: 12, day: 15 },
    retrievedAt: { year: 2026, month: 12, day: 13 },
    kind: "official",
  },
};

function renderCard(rainRiskScenarios: RainRiskScenarios) {
  render(<RainRiskScenariosCard rainRiskScenarios={rainRiskScenarios} />);
  return screen.getByRole("region", { name: "Zonas en riesgo por lluvias según CENEPRED" });
}

function itemTexts(list: HTMLElement) {
  return within(list)
    .getAllByRole("listitem")
    .map((item) => item.textContent);
}

describe("RainRiskScenariosCard", () => {
  it("lists the zones at risk today with their validity", () => {
    const card = renderCard(SCENARIOS);

    const validToday = within(card).getByRole("list", { name: "Vigentes hoy" });
    expect(itemTexts(validToday)).toEqual([
      "Costa norte y sierra norte y centro12 – 14 dic 2026Ver escenario Costa norte y sierra norte y centro (PDF)",
      "Costa centro y sur30 nov – 2 dic 2026Ver escenario Costa centro y sur (PDF)",
    ]);
  });

  it("lists the scenarios already published for later days", () => {
    const card = renderCard(SCENARIOS);

    const upcoming = within(card).getByRole("list", { name: "Próximos" });
    expect(within(upcoming).getByText("31 dic 2026 – 2 ene 2027")).toBeInTheDocument();
  });

  it("links each scenario to its official document", () => {
    renderCard(SCENARIOS);

    expect(
      screen.getByRole("link", { name: "Ver escenario Costa centro y sur (PDF)" }),
    ).toHaveAttribute("href", "https://sigrid.cenepred.gob.pe/sigridv3/documento/23794/descargar");
  });

  it("explains what the scenarios are and names the source", () => {
    const card = renderCard(SCENARIOS);

    expect(card).toHaveTextContent(
      "Escenarios de riesgo ante el pronóstico de lluvias. No son un pronóstico de El Niño.",
    );
    expect(
      within(card).getByText("Fuente: CENEPRED, SIGRID · 15 dic 2026 · Dato oficial"),
    ).toBeInTheDocument();
  });

  it("says when no scenario is valid today and hides the empty upcoming list", () => {
    const card = renderCard({ ...SCENARIOS, validToday: [], upcoming: [] });

    expect(card).toHaveTextContent("Hoy no hay escenarios de riesgo por lluvias vigentes.");
    expect(within(card).queryByRole("list", { name: "Próximos" })).not.toBeInTheDocument();
  });
});
