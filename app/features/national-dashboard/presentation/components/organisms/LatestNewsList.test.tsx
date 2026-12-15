import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { LatestNews } from "../../../application/select-latest-news";
import { LatestNewsList } from "./LatestNewsList";

const TODAY = { year: 2026, month: 12, day: 15 };

const LATEST_NEWS: LatestNews = {
  windowInDays: 14,
  items: [
    {
      type: "rain-risk-scenario",
      id: "cenepred-1160",
      date: TODAY,
      status: "valid",
      scope: "COSTA Y SIERRA NORTE Y CENTRO",
      validFrom: TODAY,
      validUntil: { year: 2026, month: 12, day: 17 },
      documentNumber: "23796",
      url: "https://sigrid.cenepred.gob.pe/sigridv3/documento/23796/descargar",
      provenance: {
        source: "CENEPRED, SIGRID",
        observedAt: TODAY,
        retrievedAt: TODAY,
        kind: "official",
      },
    },
    {
      type: "lima-yearly-high",
      id: "frutidata-potato-Canchán",
      date: { year: 2026, month: 12, day: 11 },
      foodName: "Papa canchán",
      pricePerKilogram: 5.95,
      provenance: {
        source: "MIDAGRI, FrutiData (con datos de SISAP)",
        observedAt: TODAY,
        retrievedAt: TODAY,
        kind: "calculated",
      },
    },
  ],
  unavailableSourceNames: [],
};

describe("LatestNewsList", () => {
  it("lists each item with its date, source, status, words and source line", () => {
    render(<LatestNewsList latestNews={LATEST_NEWS} />);

    const list = screen.getByRole("region", { name: "Últimas novedades" });
    expect(list).toHaveTextContent("Últimos 14 días, la más reciente primero.");
    const [scenario, price] = within(list).getAllByRole("listitem");
    expect(scenario).toHaveTextContent("15 dic");
    expect(scenario).toHaveTextContent("CENEPRED");
    expect(scenario).toHaveTextContent("Vigente");
    expect(
      within(scenario).getByRole("link", {
        name: "Escenario de riesgo por lluvias: costa y sierra norte y centro (PDF)",
      }),
    ).toHaveAttribute("href", "https://sigrid.cenepred.gob.pe/sigridv3/documento/23796/descargar");
    expect(scenario).toHaveTextContent("Del 15 al 17 dic 2026 · SIGRID, documento 23796");
    expect(scenario).toHaveTextContent("Fuente: CENEPRED, SIGRID · 15 dic 2026 · Dato oficial");
    expect(price).toHaveTextContent("11 dic");
    expect(price).toHaveTextContent("MIDAGRI");
    expect(price).toHaveTextContent("Precio");
    expect(price).toHaveTextContent(
      "Papa canchán llega a S/ 5,95 por kg en mercados mayoristas de Lima, su precio diario más alto del año.",
    );
  });

  it("says when there is no news and which source could not be read", () => {
    render(
      <LatestNewsList
        latestNews={{ windowInDays: 14, items: [], unavailableSourceNames: ["CENEPRED"] }}
      />,
    );

    const list = screen.getByRole("region", { name: "Últimas novedades" });
    expect(list).toHaveTextContent("Sin novedades en los últimos 14 días.");
    expect(list).toHaveTextContent("No pudimos leer CENEPRED; la lista puede estar incompleta.");
  });
});
