import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { addDays } from "../chart-days";

import type { DepartmentForecastBlock } from "../../../application/use-cases/get-department-forecast";
import type { DepartmentTemperaturesBlock } from "../../../application/use-cases/get-department-temperatures";
import { DailyTemperatureChart } from "./DailyTemperatureChart";

const WINDOW_START = { year: 2026, month: 11, day: 8 };
const WINDOW_END = { year: 2026, month: 12, day: 7 };

const TEMPERATURES: DepartmentTemperaturesBlock = {
  status: "available",
  data: {
    window: { from: WINDOW_START, until: WINDOW_END },
    departments: [
      {
        departmentCode: "20",
        capitalName: "Piura",
        days: Array.from({ length: 30 }, (_, offset) => ({
          date: addDays(WINDOW_START, offset),
          minimumTemperatureCelsius: offset === 24 ? 23.9 : 25.3,
          maximumTemperatureCelsius: offset === 6 ? 35 : 32,
        })),
      },
    ],
    provenance: {
      source: "Open-Meteo, ERA5",
      observedAt: WINDOW_END,
      retrievedAt: { year: 2026, month: 12, day: 14 },
      kind: "model",
    },
  },
};

const FORECAST: DepartmentForecastBlock = {
  status: "available",
  data: {
    departments: [
      {
        departmentCode: "20",
        departmentName: "Piura",
        capitalName: "Piura",
        days: Array.from({ length: 7 }, (_, offset) => ({
          date: addDays({ year: 2026, month: 12, day: 14 }, offset),
          precipitationMillimeters: 5,
          precipitationProbabilityPercentage: 60,
          minimumTemperatureCelsius: 25.2,
          maximumTemperatureCelsius: 31.8,
        })),
        totalPrecipitationMillimeters: 35,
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

function renderChart(
  temperatures: DepartmentTemperaturesBlock = TEMPERATURES,
  forecast: DepartmentForecastBlock = FORECAST,
) {
  render(
    <DailyTemperatureChart departmentCode="20" temperatures={temperatures} forecast={forecast} />,
  );
  return screen.getByRole("region", { name: "Temperatura día a día" });
}

describe("DailyTemperatureChart", () => {
  it("draws the highest and lowest temperature of the observed and forecast days", () => {
    const section = renderChart();

    expect(section).toHaveTextContent("°C · Ciudad de Piura · del 8 nov al 20 dic 2026.");
    expect(within(section).getByRole("list", { name: "Leyenda" })).toHaveTextContent(
      "MáximaMínimaPronóstico (línea punteada)",
    );
    expect(
      within(section).getByRole("img", {
        name: "Temperatura máxima y mínima en la ciudad de Piura del 8 nov al 20 dic 2026. Máxima más alta: 35 °C el 14 nov. Mínima más baja: 23,9 °C el 2 dic.",
      }),
    ).toBeInTheDocument();
    expect(section).toHaveTextContent(
      "Máxima más alta: 35 °C el 14 nov. Mínima más baja: 23,9 °C el 2 dic.",
    );
  });

  it("says when the most extreme temperature is a forecast", () => {
    const coolerForecast: DepartmentForecastBlock = {
      status: "available",
      data: {
        departments: [
          {
            departmentCode: "20",
            departmentName: "Piura",
            capitalName: "Piura",
            days: Array.from({ length: 7 }, (_, offset) => ({
              date: addDays({ year: 2026, month: 12, day: 14 }, offset),
              precipitationMillimeters: 5,
              precipitationProbabilityPercentage: 60,
              minimumTemperatureCelsius: offset === 1 ? 22.4 : 25.2,
              maximumTemperatureCelsius: 31.8,
            })),
            totalPrecipitationMillimeters: 35,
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

    const section = renderChart(TEMPERATURES, coolerForecast);

    expect(section).toHaveTextContent(
      "Máxima más alta: 35 °C el 14 nov. Mínima más baja: 22,4 °C el 15 dic (pronóstico).",
    );
  });

  it("gives every day in a table, naming the days without data and the forecast", () => {
    const section = renderChart();

    const table = within(section).getByRole("table", {
      name: "Temperatura máxima y mínima diaria en la ciudad de Piura, en °C",
    });
    const rows = within(table).getAllByRole("row");
    expect(rows).toHaveLength(44);
    expect(rows[1]).toHaveTextContent("8 nov 202632,025,3Observado");
    expect(rows[31]).toHaveTextContent("8 dic 2026Sin datoSin datoSin dato");
    expect(rows[37]).toHaveTextContent("14 dic 202631,825,2Pronóstico (hoy)");
    expect(rows[43]).toHaveTextContent("20 dic 202631,825,2Pronóstico");
  });

  it("names the sources of the observed days and of the forecast", () => {
    const section = renderChart();

    expect(section).toHaveTextContent(
      "Fuente: Open-Meteo, ERA5 · 7 dic 2026 · Modelo (estimación)",
    );
    expect(section).toHaveTextContent("Fuente: Open-Meteo · 14 dic 2026 · Modelo (estimación)");
  });

  it("says so when the temperatures cannot be read", () => {
    renderChart({ status: "unavailable" });

    expect(screen.getByRole("region", { name: "Temperatura día a día" })).toHaveTextContent(
      "No pudimos obtener la temperatura diaria de Open-Meteo. Vuelve a intentarlo más tarde.",
    );
  });
});
