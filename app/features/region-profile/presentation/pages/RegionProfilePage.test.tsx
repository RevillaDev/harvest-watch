import { render, screen } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { describe, expect, it } from "vitest";

import type { RegionEmergenciesBlock } from "~/features/emergencies";
import type { PricesScreen } from "~/features/prices";
import type { DepartmentForecastBlock, DepartmentRainfallBlock } from "~/features/weather";

import { RegionProfilePage } from "./RegionProfilePage";

const PIURA = { code: "20", name: "Piura", priceRegionCode: "200000" };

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
        multipleOfNormal: 41.02,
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

const PRICES: PricesScreen = {
  region: { code: "200000", name: "Piura" },
  regions: [{ code: "200000", name: "Piura" }],
  foods: [],
  filters: { food: null, marketLevel: null },
  regionalPrices: {
    status: "available",
    largestRises: [],
    data: {
      region: { code: "200000", name: "Piura" },
      months: [
        { year: 2026, month: 10 },
        { year: 2026, month: 11 },
        { year: 2026, month: 12 },
      ],
      foods: [],
      provenance: {
        source: "MIDAGRI, SISAP",
        observedAt: { year: 2026, month: 12, day: 14 },
        retrievedAt: { year: 2026, month: 12, day: 14 },
        kind: "official",
      },
    },
  },
};

const UNAVAILABLE_FORECAST: DepartmentForecastBlock = { status: "unavailable" };
const UNAVAILABLE_EMERGENCIES: RegionEmergenciesBlock = { status: "unavailable" };

async function renderPage(rainfall: DepartmentRainfallBlock = RAINFALL) {
  const Stub = createRoutesStub([
    {
      path: "/ficha-regional",
      Component: () => (
        <RegionProfilePage
          region={PIURA}
          regions={[PIURA, { code: "15", name: "Lima", priceRegionCode: "150000" }]}
          rainfall={rainfall}
          forecast={UNAVAILABLE_FORECAST}
          temperatures={{ status: "unavailable" }}
          regionEmergencies={UNAVAILABLE_EMERGENCIES}
          pricesScreen={PRICES}
          cropProduction={{ status: "not-recorded" }}
        />
      ),
    },
  ]);
  render(<Stub initialEntries={["/ficha-regional?region=20"]} />);
  await screen.findByRole("heading", { level: 1 });
}

describe("RegionProfilePage", () => {
  it("shows the daily temperature of the capital", async () => {
    await renderPage();

    expect(screen.getByRole("region", { name: "Temperatura día a día" })).toHaveTextContent(
      "No pudimos obtener la temperatura diaria de Open-Meteo.",
    );
  });

  it("states the rain of the region against its 2020–2025 average in the headline", async () => {
    await renderPage();

    expect(screen.getByText("Ficha regional · Perú › Piura")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Piura: 341 mm de lluvia en 30 días; el promedio 2020–2025 es 8",
      }),
    ).toBeInTheDocument();
  });

  it("names only the rain while there is no average, and the region when there is no rain", async () => {
    if (RAINFALL.status !== "available") throw new Error();
    await renderPage({
      status: "available",
      data: {
        ...RAINFALL.data,
        departments: [
          {
            ...RAINFALL.data.departments[0],
            normalRainfallMillimeters: null,
            multipleOfNormal: null,
            days: [],
          },
        ],
      },
    });

    expect(
      screen.getByRole("heading", { level: 1, name: "Piura: 341 mm de lluvia en 30 días" }),
    ).toBeInTheDocument();
  });

  it("lets the user pick another region", async () => {
    await renderPage();

    expect(screen.getByRole("combobox", { name: "Región" })).toHaveValue("20");
  });

  it("shows the weather, the emergencies and the prices of the region", async () => {
    await renderPage();

    expect(screen.getByRole("article", { name: "Lluvia últimos 30 días" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Pronóstico 7 días" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Emergencias en la región" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Precios en Piura" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Qué produce Piura" })).toHaveTextContent(
      "Fuente por integrar",
    );
  });
});
