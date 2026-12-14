import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

import {
  type DepartmentDamage,
  type DistrictDamage,
  type EmergencyPeriod,
  type EmergencyTotals,
  type HazardEmergencies,
  countPerYear,
  type MonthlyEmergencies,
  summarizeDistricts,
  summarizeEmergencies,
  type YearlyEmergencies,
} from "../../domain/services/summarize-emergencies";
import { HAZARD_TYPES } from "../../domain/value-objects/hazard-type";
import {
  coveredHazardsOf,
  type EmergencyDatasets,
  type EmergencySelection,
  type PeriodOption,
  periodOptionsOf,
  type RegionOption,
  selectEmergencies,
} from "../select-emergencies";

export type HazardTypeOption = Readonly<{ code: string; label: string }>;

export type AffectedZonesFilters = Readonly<{
  period: PeriodOption;
  hazardType:
    | (HazardTypeOption &
        Readonly<{ coveredHazards: readonly string[]; isRecordedInPeriod: boolean }>)
    | null;
  region: RegionOption | null;
}>;

export type EmergencyTimeline =
  | Readonly<{ unit: "month"; points: readonly MonthlyEmergencies[] }>
  | Readonly<{ unit: "year"; points: readonly YearlyEmergencies[] }>;

export type SelectedRegionDistricts = Readonly<{
  name: string;
  mostDamagedDistricts: readonly DistrictDamage[];
  districtCount: number;
}>;

export type AffectedZones = Readonly<{
  period: EmergencyPeriod;
  totals: EmergencyTotals;
  timeline: EmergencyTimeline;
  mainHazards: readonly HazardEmergencies[];
  mostDamagedDepartments: readonly DepartmentDamage[];
  departmentCount: number;
  periods: readonly PeriodOption[];
  hazardTypes: readonly HazardTypeOption[];
  regions: readonly RegionOption[];
  filters: AffectedZonesFilters;
  selectedRegion: SelectedRegionDistricts | null;
  provenance: DataProvenance;
}>;

export type AffectedZonesBlock =
  Readonly<{ status: "available"; data: AffectedZones }> | Readonly<{ status: "unavailable" }>;

type Dependencies = {
  datasets: EmergencyDatasets;
  mainHazardCount: number;
  mostDamagedDepartmentCount: number;
  mostDamagedDistrictCount: number;
};

export function makeGetAffectedZones({
  datasets,
  mainHazardCount,
  mostDamagedDepartmentCount,
  mostDamagedDistrictCount,
}: Dependencies) {
  return async function getAffectedZones(
    selection: EmergencySelection,
  ): Promise<AffectedZonesBlock> {
    try {
      const selected = await selectEmergencies(datasets, selection);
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
          timeline:
            selected.period.from.year === selected.period.until.year
              ? { unit: "month", points: summary.monthly }
              : { unit: "year", points: countPerYear(selected.records, selected.period) },
          mainHazards: summary.hazards.slice(0, mainHazardCount),
          mostDamagedDepartments: summary.departments.slice(0, mostDamagedDepartmentCount),
          departmentCount: summary.departments.length,
          periods: periodOptionsOf(datasets),
          hazardTypes: HAZARD_TYPES.map(({ code, label }) => ({ code, label })),
          regions: selected.regions,
          filters: {
            period: selected.periodOption,
            hazardType: selected.hazardType
              ? {
                  code: selected.hazardType.code,
                  label: selected.hazardType.label,
                  coveredHazards: coveredHazardsOf(selected),
                  isRecordedInPeriod: selected.isHazardTypeRecorded,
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
