import { render, screen, within } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { describe, expect, it } from "vitest";

import type { PricesPageScreen } from "../../application/use-cases/get-prices-page";
import { PricesPage } from "./PricesPage";

const TODAY = { year: 2026, month: 12, day: 13 };
const JUNIN = { code: "120000", name: "Junín" };

const AVAILABLE: Extract<PricesPageScreen, { view: "region" }> = {
  view: "region",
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

const ALL_REGIONS: Extract<PricesPageScreen, { view: "all-regions" }> = {
  view: "all-regions",
  regions: AVAILABLE.regions,
  foods: AVAILABLE.foods,
  filters: { food: { productCode: "0104", name: "Papa" }, marketLevel: null },
  foodAcrossRegions: {
    status: "available",
    data: {
      food: { productCode: "0104", foodName: "Papa" },
      months: [
        { year: 2026, month: 10 },
        { year: 2026, month: 11 },
        { year: 2026, month: 12 },
      ],
      rows: [
        {
          regionCode: "120000",
          regionName: "Junín",
          varietyCode: "010415",
          varietyName: "Papa yungay",
          marketLevel: "wholesale",
          publishedUnit: { name: "Kilogramo", kilograms: 1 },
          pricesPerKilogram: [1.13, 1.5, 3.5],
          variationPercentage: 133.33,
          riskLevel: "very-high",
        },
      ],
      regionsAsked: 25,
      regionsRead: 25,
      regionsWithPrices: 24,
      provenance: {
        source: "MIDAGRI, SISAP",
        observedAt: TODAY,
        retrievedAt: TODAY,
        kind: "official",
      },
    },
  },
};

function renderPage(pricesScreen: PricesPageScreen) {
  const Stub = createRoutesStub([
    {
      path: "/precios",
      Component: () => (
        <PricesPage
          pricesScreen={pricesScreen}
          fishPrices={{ status: "not-recorded" }}
          limaPotatoPrices={{ status: "unavailable" }}
          limaLemonPrices={{ status: "unavailable" }}
          lemonRise={{ status: "unavailable" }}
        />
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

  it("compares the chosen food across every region, with the largest rise in the headline", () => {
    renderPage(ALL_REGIONS);

    expect(screen.getByRole("combobox", { name: "Región" })).toHaveValue("todas");
    expect(screen.getByRole("combobox", { name: "Alimento" })).toHaveValue("0104");
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Papa sube 133,3 % en Junín frente a noviembre",
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Papa en todas las regiones" })).toBeInTheDocument();
  });

  it("downloads the chosen food of every region, within the chosen market level", () => {
    renderPage({ ...ALL_REGIONS, filters: { ...ALL_REGIONS.filters, marketLevel: "retail" } });

    expect(screen.getByRole("link", { name: "Descargar CSV" })).toHaveAttribute(
      "href",
      "/precios.csv?region=todas&alimento=0104&precio=minorista",
    );
  });

  it("asks to choose a food to compare across every region", () => {
    renderPage({
      ...ALL_REGIONS,
      filters: { food: null, marketLevel: "retail" },
      foodAcrossRegions: { status: "no-food-chosen" },
    });

    const prompt = screen.getByRole("region", { name: "Todas las regiones" });
    expect(prompt).toHaveTextContent("Elige un alimento para comparar su precio en las regiones.");
    expect(within(prompt).getByRole("link", { name: "Limón" })).toHaveAttribute(
      "href",
      "/precios?region=todas&alimento=0611&precio=minorista",
    );
  });

  it("says the prices across regions could not be obtained when SISAP fails", () => {
    renderPage({ ...ALL_REGIONS, foodAcrossRegions: { status: "unavailable" } });

    expect(screen.getByRole("region", { name: "Papa en todas las regiones" })).toHaveTextContent(
      "No pudimos obtener los precios de SISAP. Vuelve a intentarlo en unos minutos.",
    );
  });

  it("shows the daily potato prices of Lima above the prices table", () => {
    renderPage(AVAILABLE);

    const headings = screen
      .getAllByRole("heading", { level: 2 })
      .map((heading) => heading.textContent);
    expect(headings).toContain("Papa en mercados mayoristas de Lima");
    expect(headings.indexOf("Papa en mercados mayoristas de Lima")).toBeLessThan(
      headings.indexOf("Precios en Junín"),
    );
  });

  it("shows the Lima lemon chart next to the potato chart", async () => {
    renderPage(AVAILABLE);

    expect(
      await screen.findByRole("region", { name: "Limón sutil en mercados mayoristas de Lima" }),
    ).toHaveTextContent("No pudimos obtener los precios diarios de FrutiData.");
  });
});
