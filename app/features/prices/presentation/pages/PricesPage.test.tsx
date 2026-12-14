import { render, screen } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { describe, expect, it } from "vitest";

import type { PricesScreen } from "../../application/use-cases/get-prices-screen";
import { PricesPage } from "./PricesPage";

const TODAY = { year: 2026, month: 12, day: 13 };
const JUNIN = { code: "120000", name: "Junín" };

const AVAILABLE: PricesScreen = {
  region: JUNIN,
  regions: [JUNIN, { code: "150000", name: "Lima" }],
  foods: [
    { productCode: "0104", name: "Papa" },
    { productCode: "0611", name: "Limón" },
  ],
  filters: { food: null, marketLevel: null },
  regionalPrices: {
    status: "available",
    largestRises: [],
    data: {
      region: JUNIN,
      months: [
        { year: 2026, month: 10 },
        { year: 2026, month: 11 },
        { year: 2026, month: 12 },
      ],
      foods: [],
      provenance: {
        source: "MIDAGRI, SISAP",
        observedAt: TODAY,
        retrievedAt: TODAY,
        kind: "official",
      },
    },
  },
};

function renderPage(pricesScreen: PricesScreen) {
  const Stub = createRoutesStub([
    {
      path: "/precios",
      Component: () => (
        <PricesPage pricesScreen={pricesScreen} fishPrices={{ status: "not-recorded" }} />
      ),
    },
  ]);
  render(<Stub initialEntries={["/precios"]} />);
}

describe("PricesPage", () => {
  it("shows the title, the region picker and the prices of the region", () => {
    renderPage(AVAILABLE);

    expect(
      screen.getByRole("heading", { level: 1, name: "Precios de alimentos" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Región" })).toHaveValue("120000");
    expect(screen.getByRole("region", { name: "Precios en Junín" })).toBeInTheDocument();
  });

  it("shows the chosen filters and downloads the same selection as CSV", () => {
    renderPage({
      ...AVAILABLE,
      filters: { food: { productCode: "0611", name: "Limón" }, marketLevel: "wholesale" },
    });

    expect(screen.getByRole("combobox", { name: "Alimento" })).toHaveValue("0611");
    expect(screen.getByRole("combobox", { name: "Precio" })).toHaveValue("mayorista");
    expect(screen.getByRole("link", { name: "Descargar CSV" })).toHaveAttribute(
      "href",
      "/precios.csv?region=120000&alimento=0611&precio=mayorista",
    );
  });

  it("downloads only the region when no filter is chosen", () => {
    renderPage(AVAILABLE);

    expect(screen.getByRole("link", { name: "Descargar CSV" })).toHaveAttribute(
      "href",
      "/precios.csv?region=120000",
    );
  });

  it("shows the largest rise of each food above the table when there is one", () => {
    renderPage(AVAILABLE);
    expect(
      screen.queryByRole("region", { name: "Mayor alza del mes por alimento" }),
    ).not.toBeInTheDocument();

    if (AVAILABLE.regionalPrices.status !== "available") {
      throw new Error("expected prices");
    }
    renderPage({
      ...AVAILABLE,
      regionalPrices: {
        ...AVAILABLE.regionalPrices,
        largestRises: [
          {
            productCode: "0611",
            foodName: "Limón",
            varietyName: "Limon sutil bolsa",
            marketLevel: "wholesale",
            pricePerKilogram: 1.5,
            riskLevel: "high",
            variationPercentage: 24.85,
          },
        ],
      },
    });

    expect(screen.getByRole("region", { name: "Mayor alza del mes por alimento" })).toBeVisible();
  });

  it("keeps the picker and says the prices could not be obtained when SISAP fails", () => {
    renderPage({ ...AVAILABLE, regionalPrices: { status: "unavailable" } });

    expect(screen.getByRole("combobox", { name: "Región" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Precios en Junín" })).toHaveTextContent(
      "No pudimos obtener los precios de SISAP. Vuelve a intentarlo en unos minutos.",
    );
  });

  it("states in the headline the food that rose the most in the region", () => {
    if (AVAILABLE.regionalPrices.status !== "available") throw new Error();
    const rise = {
      productCode: "0104",
      varietyName: "Única",
      marketLevel: "wholesale" as const,
      pricePerKilogram: 4.71,
      riskLevel: "very-high" as const,
    };
    renderPage({
      ...AVAILABLE,
      regionalPrices: {
        ...AVAILABLE.regionalPrices,
        largestRises: [
          { ...rise, productCode: "0611", foodName: "Limón", variationPercentage: 24.85 },
          { ...rise, foodName: "Papa", variationPercentage: 79.77 },
        ],
      },
    });

    expect(screen.getByText("Precios de alimentos · mayoristas y minoristas")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Papa sube 79,8 % en Junín frente a noviembre",
      }),
    ).toBeInTheDocument();
  });

  it("shows the fish block, pending while its source is not recorded", async () => {
    renderPage(AVAILABLE);

    expect(await screen.findByRole("region", { name: "Pescado" })).toHaveTextContent(
      "Fuente por integrar",
    );
  });
});
