import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub } from "react-router";
import { describe, expect, it } from "vitest";

import type { OceanKeyFigures } from "~/features/el-nino";
import type { LimaInflationBlock, NationalPriceRisksBlock } from "~/features/prices";
import type { DepartmentRainfallBlock } from "~/features/weather";

import type { DashboardFilters } from "../../application/read-dashboard-filters";
import { NationalDashboardPage } from "./NationalDashboardPage";

const NOAA = {
  source: "NOAA CPC",
  observedAt: { year: 2026, month: 11, day: 30 },
  retrievedAt: { year: 2026, month: 12, day: 14 },
  kind: "official" as const,
};

const OCEAN_KEY_FIGURES: OceanKeyFigures = {
  latestAnomalies: {
    status: "available",
    data: {
      regions: [
        {
          region: "nino-1-2",
          weekCenter: { year: 2026, month: 12, day: 9 },
          anomalyCelsius: 6.4,
          changeFromPreviousWeekCelsius: 0,
          changeFromFourWeeksAgo: null,
        },
      ],
      provenance: { ...NOAA, observedAt: { year: 2026, month: 12, day: 9 } },
      isStale: false,
    },
  },
  oceanicNinoIndex: {
    status: "available",
    data: {
      latestSeason: { season: "SON", year: 2026, anomalyCelsius: 2.73 },
      strength: "very-strong-el-nino",
      strongestPastEvents: [],
      provenance: NOAA,
    },
  },
};

const LIMA_INFLATION: LimaInflationBlock = {
  status: "available",
  data: {
    month: { year: 2026, month: 11 },
    twelveMonthInflationPercentage: 6.27,
    target: { lowestPercentage: 1, highestPercentage: 3 },
    targetComparison: "above",
    foodAndBeveragesMonthlyChangePercentage: 2.29,
    provenance: {
      source: "BCRP, BCRPData",
      observedAt: { year: 2026, month: 11, day: 30 },
      retrievedAt: { year: 2026, month: 12, day: 14 },
      kind: "official",
    },
    foodChangeKind: "calculated",
  },
};

const RAINFALL: DepartmentRainfallBlock = {
  status: "available",
  data: {
    window: { from: { year: 2026, month: 11, day: 8 }, until: { year: 2026, month: 12, day: 7 } },
    normalPeriod: { firstYear: 2020, lastYear: 2025 },
    normalProvenance: {
      source: "Open-Meteo, ERA5",
      observedAt: { year: 2025, month: 12, day: 31 },
      retrievedAt: { year: 2026, month: 12, day: 15 },
      kind: "calculated",
    },
    departments: [
      {
        departmentCode: "20",
        departmentName: "Piura",
        capitalName: "Piura",
        rainfallMillimeters: 340.5,
        normalRainfallMillimeters: 8.3,
        multipleOfNormal: 41,
        days: [],
      },
    ],
    provenance: {
      source: "Open-Meteo, ERA5",
      observedAt: { year: 2026, month: 12, day: 7 },
      retrievedAt: { year: 2026, month: 12, day: 14 },
      kind: "model",
    },
  },
};

const NATIONAL_PRICE_RISKS: NationalPriceRisksBlock = {
  status: "available",
  data: {
    rows: [
      {
        productCode: "0702",
        foodName: "Tomate",
        varietyName: "Tomate",
        regionName: "Piura",
        regionCode: "200000",
        marketLevel: "wholesale",
        previousPricePerKilogram: 3.87,
        pricePerKilogram: 7.2,
        variationPercentage: 86.1,
        riskLevel: "very-high",
      },
    ],
    previousMonth: { year: 2026, month: 11 },
    currentMonth: { year: 2026, month: 12 },
    regionsRead: 25,
    regionsAsked: 25,
    region: null,
    provenance: {
      source: "MIDAGRI, SISAP",
      observedAt: { year: 2026, month: 12, day: 13 },
      retrievedAt: { year: 2026, month: 12, day: 14 },
      kind: "calculated",
    },
  },
};

const WHOLE_COUNTRY: DashboardFilters = { departmentCode: null, rainPeriod: "next-7-days" };

async function renderPage(filters: DashboardFilters = WHOLE_COUNTRY) {
  const Stub = createRoutesStub([
    {
      path: "/",
      Component: () => (
        <NationalDashboardPage
          filters={filters}
          oceanKeyFigures={OCEAN_KEY_FIGURES}
          limaInflation={LIMA_INFLATION}
          rainfall={RAINFALL}
          nationalPriceRisks={NATIONAL_PRICE_RISKS}
          forecast={{ status: "unavailable" }}
          departmentEmergencies={{ status: "unavailable" }}
          latestNews={{ windowInDays: 14, items: [], unavailableSourceNames: [] }}
        />
      ),
    },
  ]);
  render(<Stub initialEntries={["/"]} />);
  await screen.findByRole("heading", {
    level: 1,
    name: "El Niño hoy: dónde llueve, qué se daña y qué sube de precio",
  });
}

describe("NationalDashboardPage", () => {
  it("offers the region and rain period filters, with the whole country by default", async () => {
    await renderPage();

    const form = screen.getByRole("search", { name: "Filtrar el panel" });
    const region = within(form).getByRole("combobox", { name: "Región" });
    expect(region).toHaveValue("");
    expect(within(region).getByRole("option", { name: "Todo el Perú" })).toBeInTheDocument();
    expect(within(region).getAllByRole("option")).toHaveLength(26);
    const period = within(form).getByRole("combobox", { name: "Fecha" });
    expect(period).toHaveValue("7-dias");
    expect(
      within(period)
        .getAllByRole("option")
        .map((option) => option.textContent),
    ).toEqual(["Hoy (pronóstico)", "Próximos 7 días (pronóstico)", "Últimos 30 días (estimación)"]);
    expect(form).toHaveTextContent(
      "«Fecha» cambia la lluvia del mapa y del resumen. Los demás bloques indican su propio periodo.",
    );
  });

  it("shows the chosen filters and sends them in the address", async () => {
    const user = userEvent.setup();
    await renderPage({ departmentCode: "20", rainPeriod: "last-30-days" });

    const form = screen.getByRole("search", { name: "Filtrar el panel" });
    expect(within(form).getByRole("combobox", { name: "Región" })).toHaveValue("20");
    expect(within(form).getByRole("combobox", { name: "Fecha" })).toHaveValue("30-dias");
    expect(screen.getByRole("tab", { name: "Lluvia 30 días" })).toBeInTheDocument();

    await user.selectOptions(within(form).getByRole("combobox", { name: "Fecha" }), "hoy");
    expect(within(form).getByRole("button", { name: "Aplicar" })).toHaveAttribute("type", "submit");
  });

  it("shows the map by region", async () => {
    await renderPage();

    expect(screen.getByRole("region", { name: "Mapa por región" })).toHaveTextContent(
      "No se pudo descargar el pronóstico ni las emergencias.",
    );
  });

  it("shows the ocean key figures of El Niño", async () => {
    await renderPage();

    const keyFigures = screen.getByRole("region", { name: "Indicadores clave" });
    expect(within(keyFigures).getByRole("article", { name: "Niño 1+2" })).toHaveTextContent(
      "+6,4 °C",
    );
    expect(
      within(keyFigures).getByRole("article", { name: "Índice ONI (Pacífico central)" }),
    ).toHaveTextContent("+2,73 °C");
  });

  it("shows the inflation of Lima next to the ocean figures", async () => {
    await renderPage();

    const keyFigures = screen.getByRole("region", { name: "Indicadores clave" });
    expect(
      within(keyFigures).getByRole("article", { name: "Inflación Lima · 12 meses" }),
    ).toHaveTextContent("6,27 %");
  });

  it("leads to the El Niño screen for the details", async () => {
    await renderPage();

    expect(screen.getByRole("link", { name: "Ver El Niño hoy" })).toHaveAttribute(
      "href",
      "/el-nino",
    );
  });

  it("shows the rain of the capital with the most rain against its normal", async () => {
    await renderPage();

    const keyFigures = screen.getByRole("region", { name: "Indicadores clave" });
    expect(
      within(keyFigures).getByRole("article", { name: "Lluvia en Piura · últimos 30 días" }),
    ).toHaveTextContent("341 mm");
  });

  it("names the screen in the eyebrow line", async () => {
    await renderPage();

    expect(screen.getByText("Panel nacional · Perú")).toBeInTheDocument();
  });

  it("shows the foods at risk of rising across the regions", async () => {
    await renderPage();

    const section = screen.getByRole("region", { name: "Alimentos con riesgo de alza" });
    const rows = within(section).getAllByRole("row");
    expect(
      within(rows[1])
        .getAllByRole("cell")
        .map((cell) => cell.textContent),
    ).toEqual([
      "TomateTomate",
      "Piura (mayorista)",
      "S/ 3,87",
      "S/ 7,20",
      "Sube +86 %",
      "Muy alto",
    ]);
    expect(section).toHaveTextContent(
      "Para cada alimento, la región donde más subió su precio por kg en diciembre frente a noviembre, entre 25 de 25 regiones de SISAP.",
    );
    expect(section).toHaveTextContent(
      "Fuente: MIDAGRI, SISAP · 13 dic 2026 · Calculado por Harvest Watch",
    );
    expect(within(section).getByRole("link", { name: "Ver todos los precios" })).toHaveAttribute(
      "href",
      "/precios",
    );
  });

  it("shows the latest news", async () => {
    await renderPage();

    expect(screen.getByRole("region", { name: "Últimas novedades" })).toHaveTextContent(
      "Sin novedades en los últimos 14 días.",
    );
  });
});
