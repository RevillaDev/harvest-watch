import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { LimaWholesalePrices } from "../../../application/use-cases/get-lima-wholesale-prices";
import { LimaWholesalePriceChart } from "./LimaWholesalePriceChart";

const LAST_DAY = { year: 2026, month: 12, day: 14 };

function monthlyAverages(january: number, december: number): (number | null)[] {
  return [january, ...Array.from({ length: 10 }, () => null), december];
}

const LIMA_POTATO: LimaWholesalePrices = {
  year: 2026,
  months: Array.from({ length: 12 }, (_, index) => ({ year: 2026, month: index + 1 })),
  firstDay: { year: 2026, month: 1, day: 1 },
  lastDay: LAST_DAY,
  varieties: [
    {
      name: "Amarilla",
      monthlyAverages: monthlyAverages(2.96, 4.887),
      latestPrice: { date: { year: 2026, month: 12, day: 13 }, pricePerKilogram: 4.38 },
      highestPrice: { date: { year: 2026, month: 12, day: 11 }, pricePerKilogram: 5.43 },
    },
    {
      name: "Canchán",
      monthlyAverages: monthlyAverages(1.32, 5.2721),
      latestPrice: { date: LAST_DAY, pricePerKilogram: 4.95 },
      highestPrice: { date: { year: 2026, month: 12, day: 11 }, pricePerKilogram: 5.95 },
    },
    {
      name: "Blanca",
      monthlyAverages: monthlyAverages(0.87, 3.11),
      latestPrice: { date: { year: 2026, month: 12, day: 13 }, pricePerKilogram: 1.93 },
      highestPrice: { date: { year: 2026, month: 12, day: 9 }, pricePerKilogram: 3.68 },
    },
  ],
  provenance: {
    source: "MIDAGRI, FrutiData (con datos de SISAP)",
    observedAt: LAST_DAY,
    retrievedAt: LAST_DAY,
    kind: "calculated",
  },
};

describe("LimaWholesalePriceChart", () => {
  it("names the market, the year and the month still in progress", () => {
    render(
      <LimaWholesalePriceChart crop="potato" prices={{ status: "available", data: LIMA_POTATO }} />,
    );

    const chart = screen.getByRole("region", { name: "Papa en mercados mayoristas de Lima, 2026" });
    expect(chart).toHaveTextContent("Promedio mensual por kg, en soles. Diciembre: del 1 al 14.");
  });

  it("names each line in a legend and at its end with its latest monthly average", () => {
    render(
      <LimaWholesalePriceChart crop="potato" prices={{ status: "available", data: LIMA_POTATO }} />,
    );

    const legend = screen.getByRole("list", { name: "Leyenda" });
    expect(
      within(legend)
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual(["Amarilla", "Canchán", "Blanca"]);
    expect(screen.getByRole("img")).toHaveAccessibleName(
      "Precio mayorista promedio de la papa en Lima por mes, 2026. Diciembre: amarilla S/ 4,89, canchán S/ 5,27 y blanca S/ 3,11.",
    );
  });

  it("states the highest daily price of the year", () => {
    render(
      <LimaWholesalePriceChart crop="potato" prices={{ status: "available", data: LIMA_POTATO }} />,
    );

    expect(
      screen.getByText(
        "La canchán llegó a S/ 5,95 el 11 dic 2026, su precio diario más alto del año.",
      ),
    ).toBeInTheDocument();
  });

  it("offers the monthly averages as a table", () => {
    render(
      <LimaWholesalePriceChart crop="potato" prices={{ status: "available", data: LIMA_POTATO }} />,
    );

    const table = screen.getByRole("table", {
      name: "Precio mayorista promedio de la papa en Lima por mes, en soles por kg",
    });
    const rows = within(table).getAllByRole("row");
    expect(rows[0]).toHaveTextContent(/Mes.*Amarilla.*Canchán.*Blanca/);
    expect(rows[1]).toHaveTextContent(/Enero.*S\/ 2,96.*S\/ 1,32.*S\/ 0,87/);
    expect(rows[2]).toHaveTextContent(/Febrero.*Sin dato.*Sin dato.*Sin dato/);
    expect(rows[12]).toHaveTextContent(/Diciembre \(del 1 al 14\).*S\/ 4,89.*S\/ 5,27.*S\/ 3,11/);
  });

  it("names the source, its date, the data kind and the daily series it averages", () => {
    render(
      <LimaWholesalePriceChart crop="potato" prices={{ status: "available", data: LIMA_POTATO }} />,
    );

    expect(
      screen.getByText(
        "Fuente: MIDAGRI, FrutiData (con datos de SISAP) · 14 dic 2026 · Calculado por Harvest Watch",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Promedio de la serie diaria del 1 ene 2026 al 14 dic 2026."),
    ).toBeInTheDocument();
  });

  it("says when FrutiData could not be read", () => {
    render(<LimaWholesalePriceChart crop="potato" prices={{ status: "unavailable" }} />);

    expect(
      screen.getByRole("region", { name: "Papa en mercados mayoristas de Lima" }),
    ).toHaveTextContent(
      "No pudimos obtener los precios diarios de FrutiData. Vuelve a intentarlo más tarde.",
    );
  });

  it("shows the lemon as one unnamed line, with its highest price and what comes with it", () => {
    render(
      <LimaWholesalePriceChart
        crop="lemon"
        prices={{
          status: "available",
          data: {
            ...LIMA_POTATO,
            varieties: [
              {
                name: "Limón sutil",
                monthlyAverages: monthlyAverages(1.12, 1.494),
                latestPrice: { date: LAST_DAY, pricePerKilogram: 1.42 },
                highestPrice: { date: { year: 2026, month: 4, day: 14 }, pricePerKilogram: 2.14 },
              },
            ],
          },
        }}
      >
        <p>Nota de prueba</p>
      </LimaWholesalePriceChart>,
    );

    const chart = screen.getByRole("region", {
      name: "Limón sutil en mercados mayoristas de Lima, 2026",
    });
    expect(within(chart).queryByRole("list", { name: "Leyenda" })).not.toBeInTheDocument();
    expect(within(chart).getByRole("img")).toHaveAccessibleName(
      "Precio mayorista promedio del limón sutil en Lima por mes, 2026. Diciembre: limón sutil S/ 1,49.",
    );
    expect(chart).toHaveTextContent(
      "El limón sutil llegó a S/ 2,14 el 14 abr 2026, su precio diario más alto del año.",
    );
    expect(within(chart).getByText("Nota de prueba")).toBeInTheDocument();
  });
});
