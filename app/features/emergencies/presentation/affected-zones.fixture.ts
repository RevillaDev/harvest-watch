import type { AffectedZones } from "../application/use-cases/get-affected-zones";

function department(
  name: string,
  emergencies: number,
  cropHectaresDamaged: number,
): AffectedZones["mostDamagedDepartments"][number] {
  return {
    regionCode: name.toLowerCase(),
    department: name,
    emergencies,
    heavyRainEmergencies: 446,
    affectedPeople: 85707,
    homelessPeople: 4795,
    cropHectaresDestroyed: 2039.34,
    cropHectaresDamaged,
    roadKilometersDamaged: 143.852,
  };
}

export const AFFECTED_ZONES_2026_I: AffectedZones = {
  period: { from: { year: 2026, month: 1, day: 1 }, until: { year: 2026, month: 6, day: 30 } },
  totals: { emergencies: 9352, cropHectaresDamaged: 62433.45, homelessPeople: 59987, deaths: 94 },
  timeline: {
    unit: "month",
    points: [
      { month: { year: 2026, month: 1 }, emergencies: 1848 },
      { month: { year: 2026, month: 2 }, emergencies: 2498 },
      { month: { year: 2026, month: 3 }, emergencies: 2629 },
    ],
  },
  mainHazards: [
    { hazard: "Lluvias intensas", emergencies: 5510 },
    { hazard: "Incendios urbanos", emergencies: 904 },
  ],
  mostDamagedDepartments: [department("Cusco", 774, 11753.81), department("Puno", 266, 11677.27)],
  departmentCount: 26,
  hazardTypes: [
    { code: "lluvias-intensas", label: "Lluvias intensas" },
    { code: "inundacion", label: "Inundación" },
  ],
  regions: [
    { code: "cusco", name: "Cusco" },
    { code: "puno", name: "Puno" },
  ],
  periods: [
    { code: "2026-i", label: "Ene–jun 2026" },
    { code: "2003-2025", label: "2003–2025" },
  ],
  filters: { period: { code: "2026-i", label: "Ene–jun 2026" }, hazardType: null, region: null },
  selectedRegion: null,
  provenance: {
    source: "INDECI, datos abiertos",
    observedAt: { year: 2026, month: 6, day: 30 },
    retrievedAt: { year: 2026, month: 12, day: 13 },
    kind: "calculated",
  },
};
