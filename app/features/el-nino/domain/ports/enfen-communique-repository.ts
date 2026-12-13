import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

import type { EnfenCommunique } from "../entities/enfen-communique";

export type RecordedEnfenCommunique = Readonly<{
  communique: EnfenCommunique;
  provenance: DataProvenance;
}>;

export interface EnfenCommuniqueRepository {
  fetchLatestCommunique(): Promise<RecordedEnfenCommunique | null>;
}
