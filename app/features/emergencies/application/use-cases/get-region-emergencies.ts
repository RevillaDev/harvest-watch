import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

import {
  type DamageFigures,
  type DistrictDamage,
  type EmergencyPeriod,
  findEmergencyPeriod,
  summarizeDistricts,
  summarizeEmergencies,
} from "../../domain/services/summarize-emergencies";
import type { EmergencyDatasets } from "../select-emergencies";

export type RegionEmergencies = Readonly<{
  period: EmergencyPeriod;
  damage: DamageFigures;
  deaths: number;
  mostAffectedDistricts: readonly DistrictDamage[];
  districtCount: number;
  provenance: DataProvenance;
}>;

export type RegionEmergenciesBlock =
  Readonly<{ status: "available"; data: RegionEmergencies }> | Readonly<{ status: "unavailable" }>;

const NO_DAMAGE: DamageFigures = {
  emergencies: 0,
  heavyRainEmergencies: 0,
  affectedPeople: 0,
  homelessPeople: 0,
  cropHectaresDestroyed: 0,
  cropHectaresDamaged: 0,
  roadKilometersDamaged: 0,
};

type Dependencies = {
  datasets: EmergencyDatasets;
  mostAffectedDistrictCount: number;
};

export function makeGetRegionEmergencies({ datasets, mostAffectedDistrictCount }: Dependencies) {
  return async function getRegionEmergencies({
    areaCode,
  }: {
    areaCode: string;
  }): Promise<RegionEmergenciesBlock> {
    const departmentCode = areaCode.slice(0, 2);
    try {
      const published = await datasets[0].emergencyRecordRepository.fetchEmergencyRecords();
      const period = findEmergencyPeriod(published.records);
      if (!period) {
        return { status: "unavailable" };
      }
      const regionRecords = published.records.filter((record) =>
        record.districtUbigeo.startsWith(departmentCode),
      );
      const summary = summarizeEmergencies(regionRecords, period);
      const districts = summarizeDistricts(regionRecords);
      const [departmentDamage] = summary.departments;

      return {
        status: "available",
        data: {
          period,
          damage: departmentDamage ?? NO_DAMAGE,
          deaths: summary.totals.deaths,
          mostAffectedDistricts: [...districts]
            .sort((first, second) => second.affectedPeople - first.affectedPeople)
            .slice(0, mostAffectedDistrictCount),
          districtCount: districts.length,
          provenance: { ...published.provenance, kind: "calculated" },
        },
      };
    } catch {
      return { status: "unavailable" };
    }
  };
}
