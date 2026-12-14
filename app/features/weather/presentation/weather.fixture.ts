import type { DepartmentForecastBlock } from "../application/use-cases/get-department-forecast";
import type { DepartmentRainfallBlock } from "../application/use-cases/get-department-rainfall";

export const RAINFALL_WITH_NORMALS: DepartmentRainfallBlock = {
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

function forecastDay(day: number, precipitationMillimeters: number, probability: number) {
  return {
    date: { year: 2026, month: 12, day },
    precipitationMillimeters,
    precipitationProbabilityPercentage: probability,
    minimumTemperatureCelsius: 24.8,
    maximumTemperatureCelsius: 32.5,
  };
}

export const PIURA_FORECAST: DepartmentForecastBlock = {
  status: "available",
  data: {
    departments: [
      {
        departmentCode: "20",
        departmentName: "Piura",
        capitalName: "Piura",
        days: [
          forecastDay(14, 2.1, 92),
          forecastDay(15, 34.3, 96),
          forecastDay(16, 56.2, 96),
          forecastDay(17, 24.3, 92),
          forecastDay(18, 24.2, 89),
          forecastDay(19, 35.1, 98),
          forecastDay(20, 54, 98),
        ],
        totalPrecipitationMillimeters: 230.2,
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
