import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

import type { EmergencyRecord } from "../domain/entities/emergency-record";
import type { EmergencyRecordRepository } from "../domain/ports/emergency-record-repository";
import {
  type EmergencyPeriod,
  findEmergencyPeriod,
  summarizeEmergencies,
} from "../domain/services/summarize-emergencies";
import {
  type HazardType,
  isOfHazardType,
  resolveHazardType,
} from "../domain/value-objects/hazard-type";
import { toRegionCode } from "../domain/value-objects/region-code";

export type EmergencySelection = Readonly<{
  hazardCode: string | null;
  regionCode: string | null;
}>;

export type RegionOption = Readonly<{ code: string; name: string }>;

export type SelectedEmergencies = Readonly<{
  period: EmergencyPeriod;
  provenance: DataProvenance;
  regions: readonly RegionOption[];
  hazardType: HazardType | null;
  region: RegionOption | null;
  records: readonly EmergencyRecord[];
  regionRecords: readonly EmergencyRecord[];
}>;

export async function selectEmergencies(
  emergencyRecordRepository: EmergencyRecordRepository,
  { hazardCode, regionCode }: EmergencySelection,
): Promise<SelectedEmergencies | null> {
  const published = await emergencyRecordRepository.fetchEmergencyRecords();
  const period = findEmergencyPeriod(published.records);
  if (!period) {
    return null;
  }

  const hazardType = resolveHazardType(hazardCode);
  const records = hazardType
    ? published.records.filter((record) => isOfHazardType(record.hazard, hazardType))
    : published.records;
  const regions = regionsOf(published.records);
  const region = regions.find((option) => option.code === regionCode) ?? null;

  return {
    period,
    provenance: { ...published.provenance, kind: "calculated" },
    regions,
    hazardType,
    region,
    records,
    regionRecords: region ? records.filter((record) => record.department === region.name) : [],
  };
}

export function coveredHazardsOf(selected: SelectedEmergencies): string[] {
  return summarizeEmergencies(selected.records, selected.period)
    .hazards.map(({ hazard }) => hazard)
    .sort((a, b) => a.localeCompare(b, "es"));
}

function regionsOf(records: readonly EmergencyRecord[]): RegionOption[] {
  return [...new Set(records.map((record) => record.department))]
    .sort((a, b) => a.localeCompare(b, "es"))
    .map((name) => ({ code: toRegionCode(name), name }));
}
