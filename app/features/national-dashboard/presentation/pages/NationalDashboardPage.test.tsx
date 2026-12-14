import { render, screen, within } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { describe, expect, it } from "vitest";

import type { OceanKeyFigures } from "~/features/el-nino";
import type { LimaInflationBlock } from "~/features/prices";
import type { DepartmentRainfallBlock } from "~/features/weather";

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
    normalPeriod: { firstYear: 1991, lastYear: 2020 },
    normalProvenance: {
      source: "Open-Meteo, ERA5",
      observedAt: { year: 2020, month: 12, day: 31 },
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

async function renderPage() {
  const Stub = createRoutesStub([
    {
      path: "/",
      Component: () => (
        <NationalDashboardPage
          oceanKeyFigures={OCEAN_KEY_FIGURES}
          limaInflation={LIMA_INFLATION}
          rainfall={RAINFALL}
        />
      ),
    },
  ]);
  render(<Stub initialEntries={["/"]} />);
  await screen.findByRole("heading", { level: 1, name: "Panel nacional" });
}

describe("NationalDashboardPage", () => {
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
});
