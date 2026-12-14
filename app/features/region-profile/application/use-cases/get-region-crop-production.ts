import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";
import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

import type { CropProduction } from "../../domain/entities/crop-production";
import type { CropProductionRepository } from "../../domain/ports/crop-production-repository";

export type RegionCrop = Readonly<{
  cropName: string;
  cropType: string;
  campaign: string;
  nationalSharePercentage: number;
  harvestMonths: readonly number[];
  dashboardUrl: string;
}>;

export type RegionCropProductionBlock =
  | Readonly<{
      status: "available";
      data: Readonly<{ crops: readonly RegionCrop[]; provenance: DataProvenance }>;
    }>
  | Readonly<{ status: "not-recorded" }>
  | Readonly<{ status: "unavailable" }>;

const SOURCE = "MIDAGRI, SIEA";

export function makeGetRegionCropProduction({
  cropProductionRepository,
}: {
  cropProductionRepository: CropProductionRepository;
}) {
  return async function getRegionCropProduction({
    departmentCode,
  }: {
    departmentCode: string;
  }): Promise<RegionCropProductionBlock> {
    let recorded: readonly CropProduction[];
    try {
      recorded = await cropProductionRepository.fetchCropProduction();
    } catch {
      return { status: "unavailable" };
    }
    const regionEntries = recorded.filter((entry) => entry.departmentCode === departmentCode);
    if (regionEntries.length === 0) {
      return { status: "not-recorded" };
    }

    return {
      status: "available",
      data: {
        crops: regionEntries
          .map((entry) => ({
            cropName: entry.cropName,
            cropType: entry.cropType,
            campaign: entry.campaign,
            nationalSharePercentage:
              (entry.departmentProductionTonnes / entry.nationalProductionTonnes) * 100,
            harvestMonths: entry.harvestMonths,
            dashboardUrl: entry.dashboardUrl,
          }))
          .sort((first, second) => second.nationalSharePercentage - first.nationalSharePercentage),
        provenance: {
          source: SOURCE,
          observedAt: earliest(regionEntries.map((entry) => entry.dataUpdatedOn)),
          retrievedAt: latest(regionEntries.map((entry) => entry.transcribedOn)),
          kind: "calculated",
        },
      },
    };
  };
}

function dayNumber({ year, month, day }: CalendarDate): number {
  return year * 10_000 + month * 100 + day;
}

function earliest(dates: readonly CalendarDate[]): CalendarDate {
  return dates.reduce((first, date) => (dayNumber(date) < dayNumber(first) ? date : first));
}

function latest(dates: readonly CalendarDate[]): CalendarDate {
  return dates.reduce((last, date) => (dayNumber(date) > dayNumber(last) ? date : last));
}
