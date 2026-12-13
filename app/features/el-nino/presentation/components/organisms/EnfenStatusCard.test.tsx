import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { EnfenStatus } from "../../../application/use-cases/get-enfen-status";
import { EnfenStatusCard } from "./EnfenStatusCard";

const RECORDED_STATUS: EnfenStatus = {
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

function renderCard(enfenStatus: EnfenStatus) {
  render(<EnfenStatusCard enfenStatus={enfenStatus} />);
  return screen.getByRole("region", { name: "Estado oficial según el ENFEN" });
}

describe("EnfenStatusCard", () => {
  it("states the official alert status in words", () => {
    const card = renderCard(RECORDED_STATUS);

    expect(within(card).getByText("Alerta de El Niño Costero")).toBeInTheDocument();
  });

  it("lists the expected magnitude for each period", () => {
    const card = renderCard(RECORDED_STATUS);

    const outlook = within(card).getByRole("list", { name: "Magnitud esperada" });
    expect(
      within(outlook)
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual(["dic 2026 – feb 2027: Extraordinaria", "mar – may 2027: Fuerte"]);
  });

  it("links to the official document and names its source and transcription date", () => {
    const card = renderCard(RECORDED_STATUS);

    expect(
      within(card).getByRole("link", { name: "Ver el comunicado oficial (PDF)" }),
    ).toHaveAttribute(
      "href",
      "https://enfen.imarpe.gob.pe/download/comunicado-oficial-enfen-n-21-2026-2/",
    );
    expect(
      within(card).getByText(
        "Fuente: ENFEN, Comunicado Oficial N.° 21-2026 · 30 nov 2026 · Dato oficial",
      ),
    ).toBeInTheDocument();
    expect(
      within(card).getByText("Transcrito del documento oficial el 13 dic 2026."),
    ).toBeInTheDocument();
  });

  it("announces the date of the next communiqué", () => {
    const card = renderCard(RECORDED_STATUS);

    expect(within(card).getByText("Próximo comunicado: 14 dic 2026")).toBeInTheDocument();
    expect(within(card).queryByRole("status")).not.toBeInTheDocument();
  });

  it("warns that a newer communiqué may exist once its date has passed", () => {
    const card = renderCard({ ...RECORDED_STATUS, isPossiblyOutdated: true });

    expect(within(card).getByRole("status")).toHaveTextContent(
      "Puede haber un comunicado más reciente: el ENFEN lo anunció para el 14 dic 2026.",
    );
  });

  it("says when no communiqué has been recorded yet", () => {
    const card = renderCard({ status: "not-recorded" });

    expect(card).toHaveTextContent("Todavía no se ha registrado un comunicado del ENFEN.");
  });
});
