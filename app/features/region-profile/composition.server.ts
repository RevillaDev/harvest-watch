import { makeGetRegionCropProduction } from "./application/use-cases/get-region-crop-production";
import { PROFILE_REGIONS, resolveProfileRegion } from "./domain/value-objects/profile-region";
import { createRecordedCropProductionRepository } from "./infrastructure/adapters/recorded-crop-production-repository.server";
import cropProductionRecord from "./infrastructure/records/siea-crop-production.json";

export const getRegionCropProduction = makeGetRegionCropProduction({
  cropProductionRepository: createRecordedCropProductionRepository({
    record: cropProductionRecord,
  }),
});

export function getProfileRegions() {
  return PROFILE_REGIONS;
}

export function findProfileRegion(code: string | null) {
  return resolveProfileRegion(code);
}
