import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

export type UbigeoDistrict = Readonly<{
  code: string;
  departmentName: string;
  provinceName: string;
  districtName: string;
}>;

export type PublishedUbigeoDistricts = Readonly<{
  districts: readonly UbigeoDistrict[];
  provenance: DataProvenance;
}>;

export interface UbigeoPlaceRepository {
  fetchDistricts(): Promise<PublishedUbigeoDistricts>;
}
