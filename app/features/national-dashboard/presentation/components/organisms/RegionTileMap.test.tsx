import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub } from "react-router";
import { describe, expect, it } from "vitest";

import type { DepartmentEmergenciesBlock } from "~/features/emergencies";
import type { DepartmentForecastBlock, DepartmentRainfallBlock } from "~/features/weather";

import type { RainPeriod } from "../../../application/read-dashboard-filters";

import { RegionTileMap } from "./RegionTileMap";

function forecastDays(rainPerDay: readonly number[], minimum: number, maximum: number) {
  return rainPerDay.map((precipitationMillimeters, index) => ({
    date: { year: 2026, month: 12, day: 14 + index },
    precipitationMillimeters,
    precipitationProbabilityPercentage: 80,
    minimumTemperatureCelsius: minimum,
    maximumTemperatureCelsius: maximum,
  }));
}

const FORECAST: DepartmentForecastBlock = {
  status: "available",
  data: {
    departments: [
      {
        departmentCode: "20",
        departmentName: "Piura",
        capitalName: "Piura",
        days: forecastDays([7.9, 20, 30, 20, 20, 12.2, 10], 25.2, 31.8),
        totalPrecipitationMillimeters: 120.1,
      },
      {
        departmentCode: "08",
        departmentName: "Cusco",
        capitalName: "Cusco",
        days: forecastDays([2.4, 1, 1, 1, 1, 2, 1.8], 9, 20.3),
        totalPrecipitationMillimeters: 10.2,
      },
    ],
    provenance: {
      source: "Open-Meteo",
      observedAt: { year: 2026, month: 12, day: 14 },
      retrievedAt: { year: 2026, month: 12, day: 14 },
      kind: "model",
    },
  },
};

function damage(emergencies: number, affectedPeople: number, cropHectaresDamaged: number) {
  return {
    emergencies,
    heavyRainEmergencies: 0,
    affectedPeople,
    homelessPeople: 0,
    cropHectaresDestroyed: 0,
    cropHectaresDamaged,
    roadKilometersDamaged: 0,
  };
}

const EMERGENCIES: DepartmentEmergenciesBlock = {
  status: "available",
  data: {
    period: { from: { year: 2026, month: 1, day: 1 }, until: { year: 2026, month: 6, day: 30 } },
    departments: [
      { departmentCode: "07", damage: damage(32, 63, 0) },
      { departmentCode: "08", damage: damage(774, 85707, 11753.81) },
      { departmentCode: "20", damage: damage(388, 39173, 1639.55) },
    ],
    provenance: {
      source: "INDECI, datos abiertos",
      observedAt: { year: 2026, month: 6, day: 30 },
      retrievedAt: { year: 2026, month: 12, day: 14 },
      kind: "calculated",
    },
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
      retrievedAt: { year: 2026, month: 12, day: 14 },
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
      {
        departmentCode: "08",
        departmentName: "Cusco",
        capitalName: "Cusco",
        rainfallMillimeters: 95.2,
        normalRainfallMillimeters: 101,
        multipleOfNormal: 0.9,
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

type MapOptions = {
  forecast?: DepartmentForecastBlock;
  emergencies?: DepartmentEmergenciesBlock;
  rainfall?: DepartmentRainfallBlock;
  rainPeriod?: RainPeriod;
  focusedDepartmentCode?: string | null;
};

function renderMap({
  forecast = FORECAST,
  emergencies = EMERGENCIES,
  rainfall = RAINFALL,
  rainPeriod = "next-7-days",
  focusedDepartmentCode = null,
}: MapOptions = {}) {
  const Stub = createRoutesStub([
    {
      path: "/",
      Component: () => (
        <RegionTileMap
          forecast={forecast}
          emergencies={emergencies}
          rainfall={rainfall}
          rainPeriod={rainPeriod}
          focusedDepartmentCode={focusedDepartmentCode}
        />
      ),
    },
  ]);
  render(<Stub initialEntries={["/"]} />);
  return screen.getByRole("region", { name: "Mapa por región" });
}

describe("RegionTileMap", () => {
  it("draws one tile per department with its forecast rain, and names missing values", () => {
    const map = renderMap();

    expect(within(map).getByRole("tab", { name: "Lluvia 7 días" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    const tiles = within(map).getAllByRole("button", { name: /:/ });
    expect(tiles).toHaveLength(25);
    expect(
      within(map).getByRole("button", { name: "Piura: 120 mm de lluvia pronosticada en 7 días" }),
    ).toBeInTheDocument();
    expect(
      within(map).getByRole("button", { name: "Tumbes: sin dato de lluvia pronosticada" }),
    ).toBeInTheDocument();
    expect(map).toHaveTextContent("Lluvia pronosticada en 7 días (mm):");
    expect(map).toHaveTextContent("Fuente: Open-Meteo · 14 dic 2026 · Modelo (estimación)");
  });

  it("opens on the department with the most rain and shows its summary", () => {
    const map = renderMap();

    const summary = within(map).getByRole("region", { name: "Resumen de Piura" });
    expect(within(summary).getByRole("heading", { name: "Piura" })).toBeInTheDocument();
    expect(summary).toHaveTextContent("Lluvia hoy7,9 mm");
    expect(summary).toHaveTextContent("Lluvia 7 días (pronóstico)120,1 mm");
    expect(summary).toHaveTextContent("Temperatura hoy25–32 °C");
    expect(summary).toHaveTextContent("Emergencias en 2026388");
    expect(summary).toHaveTextContent("Personas afectadas39 173");
    expect(summary).toHaveTextContent("Cultivos dañados1 640 ha");
    expect(summary).toHaveTextContent("Emergencias del 1 ene 2026 al 30 jun 2026.");
    expect(
      within(summary).getByRole("link", { name: "Ver ficha completa de Piura" }),
    ).toHaveAttribute("href", "/ficha-regional?region=20");
    expect(
      within(map).getByRole("button", { name: "Piura: 120 mm de lluvia pronosticada en 7 días" }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("shows the summary of the department the person picks", async () => {
    const user = userEvent.setup();
    const map = renderMap();

    await user.click(
      within(map).getByRole("button", { name: "Callao: sin dato de lluvia pronosticada" }),
    );

    const summary = within(map).getByRole("region", { name: "Resumen de Callao" });
    expect(summary).toHaveTextContent("Lluvia hoySin dato");
    expect(summary).toHaveTextContent("Cultivos dañados0 ha");
  });

  it("switches to the cropland damaged by emergencies", async () => {
    const user = userEvent.setup();
    const map = renderMap();

    await user.click(within(map).getByRole("tab", { name: "Cultivos dañados 2026" }));

    expect(
      within(map).getByRole("button", {
        name: "Cusco: 11\u00a0754 hectáreas de cultivo dañadas en 2026",
      }),
    ).toBeInTheDocument();
    expect(
      within(map).getByRole("button", { name: "Tacna: sin emergencias registradas en 2026" }),
    ).toBeInTheDocument();
    expect(map).toHaveTextContent("Hectáreas de cultivo destruidas o afectadas (ha):");
    expect(map).toHaveTextContent(
      "Fuente: INDECI, datos abiertos · 30 jun 2026 · Calculado por Harvest Watch",
    );
  });

  it("gives every figure in a table", () => {
    const map = renderMap();

    const table = within(map).getByRole("table", {
      name: "Lluvia pronosticada y emergencias por departamento",
    });
    const piura = within(table).getByRole("row", { name: /Piura/ });
    expect(piura).toHaveTextContent("Piura120,13881 640");
  });

  it("shows the rain forecast for today when that period is chosen", () => {
    const map = renderMap({ rainPeriod: "today" });

    expect(within(map).getByRole("tab", { name: "Lluvia hoy" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(
      within(map).getByRole("button", { name: "Piura: 8 mm de lluvia pronosticada hoy" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(map).toHaveTextContent("Lluvia pronosticada hoy (mm):");
    expect(map).toHaveTextContent("Fuente: Open-Meteo · 14 dic 2026 · Modelo (estimación)");
    const table = within(map).getByRole("table", {
      name: "Lluvia pronosticada y emergencias por departamento",
    });
    expect(
      within(table).getByRole("columnheader", { name: "Lluvia hoy (mm)" }),
    ).toBeInTheDocument();
    expect(within(table).getByRole("row", { name: /Piura/ })).toHaveTextContent("Piura7,93881 640");
  });

  it("shows the rain of the last 30 days, estimated by ERA5, when that period is chosen", () => {
    const map = renderMap({ rainPeriod: "last-30-days" });

    expect(within(map).getByRole("tab", { name: "Lluvia 30 días" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(
      within(map).getByRole("button", { name: "Piura: 341 mm de lluvia del 8 nov al 7 dic 2026" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(
      within(map).getByRole("button", {
        name: "Tumbes: sin dato de lluvia de los últimos 30 días",
      }),
    ).toBeInTheDocument();
    expect(map).toHaveTextContent("Lluvia del 8 nov al 7 dic 2026 (mm):");
    expect(map).toHaveTextContent("Fuente: Open-Meteo, ERA5 · 7 dic 2026 · Modelo (estimación)");
    const summary = within(map).getByRole("region", { name: "Resumen de Piura" });
    expect(summary).toHaveTextContent("Lluvia hoy7,9 mm");
    expect(summary).toHaveTextContent("Lluvia 30 días340,5 mm");
    expect(summary).toHaveTextContent(
      "Lluvia del 8 nov al 7 dic 2026, estimada en la ciudad de Piura.",
    );
    const table = within(map).getByRole("table", {
      name: "Lluvia de los últimos 30 días y emergencias por departamento",
    });
    expect(within(table).getByRole("row", { name: /Cusco/ })).toHaveTextContent(
      "Cusco95,277411 754",
    );
  });

  it("says so when the rain of the last 30 days cannot be read", () => {
    const map = renderMap({ rainPeriod: "last-30-days", rainfall: { status: "unavailable" } });

    expect(map).toHaveTextContent("No se pudo descargar la lluvia de los últimos 30 días.");
    expect(
      within(map).getByRole("button", { name: "Piura: sin dato de lluvia de los últimos 30 días" }),
    ).toBeInTheDocument();
  });

  it("opens on the department chosen in the region filter", () => {
    const map = renderMap({ focusedDepartmentCode: "08" });

    expect(within(map).getByRole("region", { name: "Resumen de Cusco" })).toBeInTheDocument();
    expect(
      within(map).getByRole("button", { name: "Cusco: 10 mm de lluvia pronosticada en 7 días" }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("says so when neither the forecast nor the emergencies can be read", () => {
    renderMap({ forecast: { status: "unavailable" }, emergencies: { status: "unavailable" } });

    expect(screen.getByRole("region", { name: "Mapa por región" })).toHaveTextContent(
      "No se pudo descargar el pronóstico ni las emergencias.",
    );
  });
});
