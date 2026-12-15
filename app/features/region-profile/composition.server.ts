import { makeGetRegionCropProduction } from "./application/use-cases/get-region-crop-production";
import { makeGetRegionPlaces } from "./application/use-cases/get-region-places";
import { makeSearchPlaces } from "./application/use-cases/search-places";
import { PROFILE_REGIONS, resolveProfileRegion } from "./domain/value-objects/profile-region";
import { createRecordedCropProductionRepository } from "./infrastructure/adapters/recorded-crop-production-repository.server";
import { createRecordedUbigeoPlaceRepository } from "./infrastructure/adapters/recorded-ubigeo-place-repository.server";
import ineiUbigeoRecord from "./infrastructure/records/inei-ubigeo-2022.json";
import cropProductionRecord from "./infrastructure/records/siea-crop-production.json";

const PLACE_SEARCH_MAXIMUM_RESULTS = 8;

export const getRegionCropProduction = makeGetRegionCropProduction({
  cropProductionRepository: createRecordedCropProductionRepository({
    record: cropProductionRecord,
  }),
});

const ubigeoPlaceRepository = createRecordedUbigeoPlaceRepository({ record: ineiUbigeoRecord });

export const getRegionPlaces = makeGetRegionPlaces({ ubigeoPlaceRepository });

export const searchPlaces = makeSearchPlaces({
  ubigeoPlaceRepository,
  maximumResults: PLACE_SEARCH_MAXIMUM_RESULTS,
});

export function getProfileRegions() {
  return PROFILE_REGIONS;
}

export function findProfileRegion(code: string | null) {
  return resolveProfileRegion(code);
}
