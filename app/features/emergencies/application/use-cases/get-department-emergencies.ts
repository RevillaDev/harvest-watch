import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

import {
  type DamageFigures,
  type EmergencyPeriod,
  findEmergencyPeriod,
  summarizeEmergencies,
} from "../../domain/services/summarize-emergencies";
import type { EmergencyDatasets } from "../select-emergencies";

const DEPARTMENT_CODE_LENGTH = 2;

export type DepartmentEmergencySummary = Readonly<{
  departmentCode: string;
  damage: DamageFigures;
}>;

export type DepartmentEmergencies = Readonly<{
  period: EmergencyPeriod;
  departments: readonly DepartmentEmergencySummary[];
  provenance: DataProvenance;
}>;

export type DepartmentEmergenciesBlock =
  | Readonly<{ status: "available"; data: DepartmentEmergencies }>
  | Readonly<{ status: "unavailable" }>;

type Dependencies = {
  datasets: EmergencyDatasets;
};

export function makeGetDepartmentEmergencies({ datasets }: Dependencies) {
  return async function getDepartmentEmergencies(): Promise<DepartmentEmergenciesBlock> {
    try {
      const published = await datasets[0].emergencyRecordRepository.fetchEmergencyRecords();
      const period = findEmergencyPeriod(published.records);
      if (!period) {
        return { status: "unavailable" };
      }
      const departmentCodes = [
        ...new Set(
          published.records.map((record) => record.districtUbigeo.slice(0, DEPARTMENT_CODE_LENGTH)),
        ),
      ].sort();
      return {
        status: "available",
        data: {
          period,
          departments: departmentCodes.map((departmentCode) => {
            const departmentRecords = published.records.filter((record) =>
              record.districtUbigeo.startsWith(departmentCode),
            );
            const namesOfTheDepartment = summarizeEmergencies(
              departmentRecords,
              period,
            ).departments;
            return { departmentCode, damage: addUpDamage(namesOfTheDepartment) };
          }),
          provenance: { ...published.provenance, kind: "calculated" },
        },
      };
    } catch {
      return { status: "unavailable" };
    }
  };
}

function addUpDamage(damages: readonly DamageFigures[]): DamageFigures {
  const total = (field: keyof DamageFigures) =>
    Math.round(damages.reduce((sum, damage) => sum + damage[field], 0) * 100) / 100;
  return {
    emergencies: total("emergencies"),
    heavyRainEmergencies: total("heavyRainEmergencies"),
    affectedPeople: total("affectedPeople"),
    homelessPeople: total("homelessPeople"),
    cropHectaresDestroyed: total("cropHectaresDestroyed"),
    cropHectaresDamaged: total("cropHectaresDamaged"),
    roadKilometersDamaged: total("roadKilometersDamaged"),
  };
}
