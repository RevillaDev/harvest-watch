import type { UbigeoPlaceRepository } from "../../domain/ports/ubigeo-place-repository";

export type PlaceSearchEntry = Readonly<{ label: string; category: string; href: string }>;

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
    throw new Error(`Not implemented: ${query} ${maximumResults} ${typeof ubigeoPlaceRepository}`);
  };
}
