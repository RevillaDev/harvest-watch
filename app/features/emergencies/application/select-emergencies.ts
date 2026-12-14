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
  isRecordedInCatalogue,
  resolveHazardType,
} from "../domain/value-objects/hazard-type";
import { toRegionCode } from "../domain/value-objects/region-code";

export type EmergencyDataset = Readonly<{
  code: string;
  label: string;
  emergencyRecordRepository: EmergencyRecordRepository;
}>;

export type EmergencyDatasets = readonly [EmergencyDataset, ...EmergencyDataset[]];

export type EmergencySelection = Readonly<{
  periodCode: string | null;
  hazardCode: string | null;
  regionCode: string | null;
}>;

export type PeriodOption = Readonly<{ code: string; label: string }>;

export type RegionOption = Readonly<{ code: string; name: string }>;

export type SelectedEmergencies = Readonly<{
  periodOption: PeriodOption;
  isDefaultPeriod: boolean;
  period: EmergencyPeriod;
  provenance: DataProvenance;
  regions: readonly RegionOption[];
  hazardType: HazardType | null;
  isHazardTypeRecorded: boolean;
  region: RegionOption | null;
  records: readonly EmergencyRecord[];
  regionRecords: readonly EmergencyRecord[];
}>;

export function periodOptionsOf(datasets: EmergencyDatasets): PeriodOption[] {
  return datasets.map(({ code, label }) => ({ code, label }));
}

export async function selectEmergencies(
  datasets: EmergencyDatasets,
  { periodCode, hazardCode, regionCode }: EmergencySelection,
): Promise<SelectedEmergencies | null> {
  const dataset = datasets.find(({ code }) => code === periodCode) ?? datasets[0];
  const published = await dataset.emergencyRecordRepository.fetchEmergencyRecords();
  const period = findEmergencyPeriod(published.records);
  if (!period) {
    return null;
  }

  const hazardType = resolveHazardType(hazardCode);
  const records = hazardType
    ? published.records.filter((record) => isOfHazardType(record, hazardType))
    : published.records;
  const regions = regionsOf(published.records);
  const region = regions.find((option) => option.code === regionCode) ?? null;

  return {
    periodOption: { code: dataset.code, label: dataset.label },
    isDefaultPeriod: dataset === datasets[0],
    period,
    provenance: { ...published.provenance, kind: "calculated" },
    regions,
    hazardType,
    isHazardTypeRecorded: hazardType
      ? isRecordedInCatalogue(hazardType, published.records[0].hazardCatalogue)
      : true,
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
