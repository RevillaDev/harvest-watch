import { makeGetRegionCropProduction } from "./application/use-cases/get-region-crop-production";
import { makeGetRegionPlaces } from "./application/use-cases/get-region-places";
import { PROFILE_REGIONS, resolveProfileRegion } from "./domain/value-objects/profile-region";
import { createRecordedCropProductionRepository } from "./infrastructure/adapters/recorded-crop-production-repository.server";
import { createRecordedUbigeoPlaceRepository } from "./infrastructure/adapters/recorded-ubigeo-place-repository.server";
import ineiUbigeoRecord from "./infrastructure/records/inei-ubigeo-2022.json";
import cropProductionRecord from "./infrastructure/records/siea-crop-production.json";

export const getRegionCropProduction = makeGetRegionCropProduction({
  cropProductionRepository: createRecordedCropProductionRepository({
    record: cropProductionRecord,
  }),
});

export const getRegionPlaces = makeGetRegionPlaces({
  ubigeoPlaceRepository: createRecordedUbigeoPlaceRepository({ record: ineiUbigeoRecord }),
});

export function getProfileRegions() {
  return PROFILE_REGIONS;
}

export function findProfileRegion(code: string | null) {
  return resolveProfileRegion(code);
}
