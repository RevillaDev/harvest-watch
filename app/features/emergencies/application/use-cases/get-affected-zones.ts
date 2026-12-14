import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

import type { EmergencyRecordRepository } from "../../domain/ports/emergency-record-repository";
import {
  type DepartmentDamage,
  type EmergencyPeriod,
  type EmergencyTotals,
  type HazardEmergencies,
  findEmergencyPeriod,
  type MonthlyEmergencies,
  summarizeEmergencies,
} from "../../domain/services/summarize-emergencies";

export type AffectedZones = Readonly<{
  period: EmergencyPeriod;
  totals: EmergencyTotals;
  monthly: readonly MonthlyEmergencies[];
  mainHazards: readonly HazardEmergencies[];
  mostDamagedDepartments: readonly DepartmentDamage[];
  departmentCount: number;
  provenance: DataProvenance;
}>;

export type AffectedZonesBlock =
  Readonly<{ status: "available"; data: AffectedZones }> | Readonly<{ status: "unavailable" }>;

type Dependencies = {
  emergencyRecordRepository: EmergencyRecordRepository;
  mainHazardCount: number;
  mostDamagedDepartmentCount: number;
};

export function makeGetAffectedZones({
  emergencyRecordRepository,
  mainHazardCount,
  mostDamagedDepartmentCount,
}: Dependencies) {
  return async function getAffectedZones(): Promise<AffectedZonesBlock> {
    try {
      const { records, provenance } = await emergencyRecordRepository.fetchEmergencyRecords();
      const period = findEmergencyPeriod(records);
      if (!period) {
        return { status: "unavailable" };
      }
      const summary = summarizeEmergencies(records, period);
      return {
        status: "available",
        data: {
          period,
          totals: summary.totals,
          monthly: summary.monthly,
          mainHazards: summary.hazards.slice(0, mainHazardCount),
          mostDamagedDepartments: summary.departments.slice(0, mostDamagedDepartmentCount),
          departmentCount: summary.departments.length,
          provenance: { ...provenance, kind: "calculated" },
        },
      };
    } catch {
      return { status: "unavailable" };
    }
  };
}
