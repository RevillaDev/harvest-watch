import type { EmergencyRecord, HazardCatalogue } from "../entities/emergency-record";

type HazardMatch =
  | Readonly<{ kind: "exactly"; indeciHazard: string }>
  | Readonly<{ kind: "startsWith"; indeciHazardPrefix: string }>;

export type HazardType = Readonly<{
  code: string;
  label: string;
  matchIn: Readonly<Record<HazardCatalogue, HazardMatch | null>>;
}>;

function exactly(indeciHazard: string): HazardMatch {
  return { kind: "exactly", indeciHazard };
}

export const HAZARD_TYPES: readonly HazardType[] = [
  {
    code: "lluvias-intensas",
    label: "Lluvias intensas",
    matchIn: { detailed: exactly("Lluvias intensas"), grouped: exactly("Lluvia intensa") },
  },
  {
    code: "inundacion",
    label: "Inundación",
    matchIn: {
      detailed: { kind: "startsWith", indeciHazardPrefix: "Inundación" },
      grouped: exactly("Inundacion"),
    },
  },
  {
    code: "huaico",
    label: "Huaico",
    matchIn: { detailed: exactly("Huaico"), grouped: exactly("Huayco") },
  },
  {
    code: "deslizamiento",
    label: "Deslizamiento",
    matchIn: { detailed: exactly("Deslizamiento"), grouped: exactly("Deslizamiento") },
  },
  {
    code: "sequia",
    label: "Sequía",
    matchIn: { detailed: exactly("Sequía"), grouped: exactly("Sequia") },
  },
  {
    code: "helada",
    label: "Helada",
    matchIn: { detailed: exactly("Helada"), grouped: null },
  },
];

export const HEAVY_RAIN_HAZARD_TYPE = HAZARD_TYPES[0];

export function resolveHazardType(code: string | null): HazardType | null {
  return HAZARD_TYPES.find((type) => type.code === code) ?? null;
}

export function isRecordedInCatalogue(type: HazardType, catalogue: HazardCatalogue): boolean {
  return type.matchIn[catalogue] !== null;
}

export function isOfHazardType(
  { hazard, hazardCatalogue }: Pick<EmergencyRecord, "hazard" | "hazardCatalogue">,
  type: HazardType,
): boolean {
  const match = type.matchIn[hazardCatalogue];
  if (!match) {
    return false;
  }
  const comparableHazard = hazard.toLocaleLowerCase("es");
  if (match.kind === "exactly") {
    return comparableHazard === match.indeciHazard.toLocaleLowerCase("es");
  }
  return comparableHazard.startsWith(match.indeciHazardPrefix.toLocaleLowerCase("es"));
}
