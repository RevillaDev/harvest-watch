import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

import type { EmergencyRecordRepository } from "../../domain/ports/emergency-record-repository";
import {
  type DepartmentDamage,
  type DistrictDamage,
  type EmergencyPeriod,
  type EmergencyTotals,
  type HazardEmergencies,
  type MonthlyEmergencies,
  summarizeDistricts,
  summarizeEmergencies,
} from "../../domain/services/summarize-emergencies";
import { HAZARD_TYPES } from "../../domain/value-objects/hazard-type";
import {
  coveredHazardsOf,
  type EmergencySelection,
  type RegionOption,
  selectEmergencies,
} from "../select-emergencies";

export type HazardTypeOption = Readonly<{ code: string; label: string }>;

export type AffectedZonesFilters = Readonly<{
  hazardType: (HazardTypeOption & Readonly<{ coveredHazards: readonly string[] }>) | null;
  region: RegionOption | null;
}>;

export type SelectedRegionDistricts = Readonly<{
  name: string;
  mostDamagedDistricts: readonly DistrictDamage[];
  districtCount: number;
}>;

export type AffectedZones = Readonly<{
  period: EmergencyPeriod;
  totals: EmergencyTotals;
  monthly: readonly MonthlyEmergencies[];
  mainHazards: readonly HazardEmergencies[];
  mostDamagedDepartments: readonly DepartmentDamage[];
  departmentCount: number;
  hazardTypes: readonly HazardTypeOption[];
  regions: readonly RegionOption[];
  filters: AffectedZonesFilters;
  selectedRegion: SelectedRegionDistricts | null;
  provenance: DataProvenance;
}>;

export type AffectedZonesBlock =
  Readonly<{ status: "available"; data: AffectedZones }> | Readonly<{ status: "unavailable" }>;

type Dependencies = {
  emergencyRecordRepository: EmergencyRecordRepository;
  mainHazardCount: number;
  mostDamagedDepartmentCount: number;
  mostDamagedDistrictCount: number;
};

export function makeGetAffectedZones({
  emergencyRecordRepository,
  mainHazardCount,
  mostDamagedDepartmentCount,
  mostDamagedDistrictCount,
}: Dependencies) {
  return async function getAffectedZones(
    selection: EmergencySelection,
  ): Promise<AffectedZonesBlock> {
    try {
      const selected = await selectEmergencies(emergencyRecordRepository, selection);
      if (!selected) {
        return { status: "unavailable" };
      }
      const summary = summarizeEmergencies(selected.records, selected.period);
      const districts = summarizeDistricts(selected.regionRecords);

      return {
        status: "available",
        data: {
          period: selected.period,
          totals: summary.totals,
          monthly: summary.monthly,
          mainHazards: summary.hazards.slice(0, mainHazardCount),
          mostDamagedDepartments: summary.departments.slice(0, mostDamagedDepartmentCount),
          departmentCount: summary.departments.length,
          hazardTypes: HAZARD_TYPES.map(({ code, label }) => ({ code, label })),
          regions: selected.regions,
          filters: {
            hazardType: selected.hazardType
              ? {
                  code: selected.hazardType.code,
                  label: selected.hazardType.label,
                  coveredHazards: coveredHazardsOf(selected),
                }
              : null,
            region: selected.region,
          },
          selectedRegion: selected.region
            ? {
                name: selected.region.name,
                mostDamagedDistricts: districts.slice(0, mostDamagedDistrictCount),
                districtCount: districts.length,
              }
            : null,
          provenance: selected.provenance,
        },
      };
    } catch {
      return { status: "unavailable" };
    }
  };
}
