import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

import type { OceanicNinoIndexSeason } from "../entities/oceanic-nino-index-season";

export type OceanicNinoIndexDataset = Readonly<{
  seasons: readonly OceanicNinoIndexSeason[];
  provenance: DataProvenance;
}>;

export interface OceanicNinoIndexRepository {
  fetchSeasons(): Promise<OceanicNinoIndexDataset>;
}
