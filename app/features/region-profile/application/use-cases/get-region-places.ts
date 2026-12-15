import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

import type { UbigeoPlaceRepository } from "../../domain/ports/ubigeo-place-repository";

export type Place = Readonly<{ code: string; name: string }>;

export type RegionPlaceChoices = Readonly<{
  provinces: readonly Place[];
  province: Place | null;
  districts: readonly Place[];
  district: Place | null;
  provenance: DataProvenance;
}>;

export type RegionPlaces = Readonly<{
  areaCode: string;
  choices:
    | Readonly<{ status: "available"; data: RegionPlaceChoices }>
    | Readonly<{ status: "unavailable" }>;
}>;

type Dependencies = {
  ubigeoPlaceRepository: UbigeoPlaceRepository;
};

export function makeGetRegionPlaces({ ubigeoPlaceRepository }: Dependencies) {
  return async function getRegionPlaces({
    departmentCode,
    provinceCode,
    districtCode,
  }: {
    departmentCode: string;
    provinceCode: string | null;
    districtCode: string | null;
  }): Promise<RegionPlaces> {
    throw new Error(
      `Not implemented: ${departmentCode} ${provinceCode} ${districtCode} ${typeof ubigeoPlaceRepository}`,
    );
  };
}
