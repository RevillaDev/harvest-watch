import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

import type { EmergencyRecord } from "../entities/emergency-record";

export type PublishedEmergencyRecords = Readonly<{
  records: readonly EmergencyRecord[];
  provenance: DataProvenance;
}>;

export interface EmergencyRecordRepository {
  fetchEmergencyRecords(): Promise<PublishedEmergencyRecords>;
}
