type HazardMatch =
  | Readonly<{ kind: "exactly"; indeciHazard: string }>
  | Readonly<{ kind: "startsWith"; indeciHazardPrefix: string }>;

export type HazardType = Readonly<{ code: string; label: string; match: HazardMatch }>;

export const HAZARD_TYPES: readonly HazardType[] = [
  {
    code: "lluvias-intensas",
    label: "Lluvias intensas",
    match: { kind: "exactly", indeciHazard: "Lluvias intensas" },
  },
  {
    code: "inundacion",
    label: "Inundación",
    match: { kind: "startsWith", indeciHazardPrefix: "Inundación" },
  },
  { code: "huaico", label: "Huaico", match: { kind: "exactly", indeciHazard: "Huaico" } },
  {
    code: "deslizamiento",
    label: "Deslizamiento",
    match: { kind: "exactly", indeciHazard: "Deslizamiento" },
  },
  { code: "sequia", label: "Sequía", match: { kind: "exactly", indeciHazard: "Sequía" } },
  { code: "helada", label: "Helada", match: { kind: "exactly", indeciHazard: "Helada" } },
];

export function resolveHazardType(code: string | null): HazardType | null {
  return HAZARD_TYPES.find((type) => type.code === code) ?? null;
}

export function isOfHazardType(hazard: string, { match }: HazardType): boolean {
  const comparableHazard = hazard.toLocaleLowerCase("es");
  if (match.kind === "exactly") {
    return comparableHazard === match.indeciHazard.toLocaleLowerCase("es");
  }
  return comparableHazard.startsWith(match.indeciHazardPrefix.toLocaleLowerCase("es"));
}
