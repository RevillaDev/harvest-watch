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

const PROVINCE_CODE_LENGTH = 4;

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
    try {
      const { districts, provenance } = await ubigeoPlaceRepository.fetchDistricts();
      const regionDistricts = districts.filter((district) =>
        district.code.startsWith(departmentCode),
      );
      const provinces = sortByName(
        uniqueByCode(
          regionDistricts.map((district) => ({
            code: district.code.slice(0, PROVINCE_CODE_LENGTH),
            name: district.provinceName,
          })),
        ),
      );
      const province = provinces.find((candidate) => candidate.code === provinceCode) ?? null;
      const provinceDistricts = province
        ? sortByName(
            regionDistricts
              .filter((district) => district.code.startsWith(province.code))
              .map((district) => ({ code: district.code, name: district.districtName })),
          )
        : [];
      const district =
        provinceDistricts.find((candidate) => candidate.code === districtCode) ?? null;

      return {
        areaCode: district?.code ?? province?.code ?? departmentCode,
        choices: {
          status: "available",
          data: { provinces, province, districts: provinceDistricts, district, provenance },
        },
      };
    } catch {
      return { areaCode: departmentCode, choices: { status: "unavailable" } };
    }
  };
}

function uniqueByCode(places: readonly Place[]): Place[] {
  return [...new Map(places.map((place) => [place.code, place])).values()];
}

function sortByName(places: readonly Place[]): Place[] {
  return [...places].sort((first, second) => first.name.localeCompare(second.name, "es"));
}
