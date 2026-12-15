import type { UbigeoPlaceRepository } from "../../domain/ports/ubigeo-place-repository";

export function createRecordedUbigeoPlaceRepository({
  record,
}: {
  record: unknown;
}): UbigeoPlaceRepository {
  return {
    async fetchDistricts() {
      throw new Error(`Not implemented: ${typeof record}`);
    },
  };
}
