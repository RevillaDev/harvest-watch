import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { EnfenStatus } from "../../../application/use-cases/get-enfen-status";
import { EnfenForecastTimeline } from "./EnfenForecastTimeline";

type RecordedEnfenStatus = Extract<EnfenStatus, { status: "recorded" }>;

const RECORDED_ALERT: RecordedEnfenStatus = {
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

function renderTimeline() {
  render(<EnfenForecastTimeline enfenStatus={RECORDED_ALERT} />);
  return screen.getByRole("region", { name: "Pronóstico oficial del ENFEN" });
}

describe("EnfenForecastTimeline", () => {
  it("lists each period of the outlook in order with its magnitude in words", () => {
    const timeline = renderTimeline();

    expect(
      within(within(timeline).getByRole("list"))
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual(["dic 2026 – feb 2027Extraordinaria", "mar – may 2027Fuerte"]);
  });

  it("links to the official document and names its source and transcription date", () => {
    const timeline = renderTimeline();

    expect(
      within(timeline).getByRole("link", { name: "Ver el comunicado oficial (PDF)" }),
    ).toHaveAttribute(
      "href",
      "https://enfen.imarpe.gob.pe/download/comunicado-oficial-enfen-n-21-2026-2/",
    );
    expect(timeline).toHaveTextContent(
      "Fuente: ENFEN, Comunicado Oficial N.° 21-2026 · 30 nov 2026 · Dato oficial",
    );
    expect(timeline).toHaveTextContent("Transcrito del documento oficial el 13 dic 2026.");
  });
});
