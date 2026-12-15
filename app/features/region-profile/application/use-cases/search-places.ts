import type {
  UbigeoDistrict,
  UbigeoPlaceRepository,
} from "../../domain/ports/ubigeo-place-repository";
import { PROFILE_REGIONS } from "../../domain/value-objects/profile-region";
import { formatPlaceName } from "../format-place-name";

export type PlaceSearchEntry = Readonly<{ label: string; category: string; href: string }>;

type FoundPlace = Readonly<{
  entry: PlaceSearchEntry;
  rank: number;
  isProvince: boolean;
}>;

const MINIMUM_QUERY_LENGTH = 2;
const PROVINCE_CODE_LENGTH = 4;
const STARTS_WITH_QUERY = 0;
const WORD_STARTS_WITH_QUERY = 1;
const CONTAINS_QUERY = 2;

type Dependencies = {
  ubigeoPlaceRepository: UbigeoPlaceRepository;
  maximumResults: number;
};

export function makeSearchPlaces({ ubigeoPlaceRepository, maximumResults }: Dependencies) {
  return async function searchPlaces({
    query,
  }: {
    query: string;
  }): Promise<readonly PlaceSearchEntry[]> {
    const normalizedQuery = normalize(query);
    if (normalizedQuery.length < MINIMUM_QUERY_LENGTH) {
      return [];
    }
    try {
      const { districts } = await ubigeoPlaceRepository.fetchDistricts();
      return [
        ...findProvinces(districts, normalizedQuery),
        ...findDistricts(districts, normalizedQuery),
      ]
        .sort(
          (first, second) =>
            first.rank - second.rank ||
            Number(second.isProvince) - Number(first.isProvince) ||
            first.entry.label.localeCompare(second.entry.label, "es"),
        )
        .slice(0, maximumResults)
        .map((found) => found.entry);
    } catch {
      return [];
    }
  };
}

function findProvinces(districts: readonly UbigeoDistrict[], query: string): FoundPlace[] {
  const firstDistrictByProvince = new Map<string, UbigeoDistrict>();
  for (const district of districts) {
    const provinceCode = district.code.slice(0, PROVINCE_CODE_LENGTH);
    if (!firstDistrictByProvince.has(provinceCode)) {
      firstDistrictByProvince.set(provinceCode, district);
    }
  }
  return [...firstDistrictByProvince].flatMap(([provinceCode, district]) => {
    const rank = rankMatch(district.provinceName, query);
    if (rank === null) {
      return [];
    }
    const departmentCode = provinceCode.slice(0, 2);
    return [
      {
        rank,
        isProvince: true,
        entry: {
          label: formatPlaceName(district.provinceName),
          category: `Provincia · ${departmentName(departmentCode, district)}`,
          href: `/ficha-regional?region=${departmentCode}&provincia=${provinceCode}`,
        },
      },
    ];
  });
}

function findDistricts(districts: readonly UbigeoDistrict[], query: string): FoundPlace[] {
  return districts.flatMap((district) => {
    const rank = rankMatch(district.districtName, query);
    if (rank === null) {
      return [];
    }
    const departmentCode = district.code.slice(0, 2);
    const provinceCode = district.code.slice(0, PROVINCE_CODE_LENGTH);
    return [
      {
        rank,
        isProvince: false,
        entry: {
          label: formatPlaceName(district.districtName),
          category: `Distrito · ${formatPlaceName(district.provinceName)}, ${departmentName(departmentCode, district)}`,
          href: `/ficha-regional?region=${departmentCode}&provincia=${provinceCode}&distrito=${district.code}`,
        },
      },
    ];
  });
}

function rankMatch(name: string, query: string): number | null {
  const normalizedName = normalize(name);
  if (normalizedName.startsWith(query)) {
    return STARTS_WITH_QUERY;
  }
  if (normalizedName.split(" ").some((word) => word.startsWith(query))) {
    return WORD_STARTS_WITH_QUERY;
  }
  return normalizedName.includes(query) ? CONTAINS_QUERY : null;
}

function departmentName(departmentCode: string, district: UbigeoDistrict): string {
  return (
    PROFILE_REGIONS.find((region) => region.code === departmentCode)?.name ??
    formatPlaceName(district.departmentName)
  );
}

function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase("es")
    .trim();
}
