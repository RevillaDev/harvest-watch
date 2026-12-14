import { toRegionCode } from "./region-code";

const ACCENTED_DEPARTMENT_NAMES: Readonly<Record<string, string>> = {
  ancash: "Áncash",
  apurimac: "Apurímac",
  huanuco: "Huánuco",
  junin: "Junín",
  "san-martin": "San Martín",
};

export function toDepartmentName(name: string): string {
  return ACCENTED_DEPARTMENT_NAMES[toRegionCode(name)] ?? name;
}
