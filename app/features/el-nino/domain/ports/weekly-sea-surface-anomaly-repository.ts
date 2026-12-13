import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

import type { WeeklySeaSurfaceAnomaly } from "../entities/weekly-sea-surface-anomaly";

export type WeeklySeaSurfaceAnomalyDataset = Readonly<{
  readings: readonly WeeklySeaSurfaceAnomaly[];
  provenance: DataProvenance;
}>;

export interface WeeklySeaSurfaceAnomalyRepository {
  fetchWeeklyAnomalies(): Promise<WeeklySeaSurfaceAnomalyDataset>;
}
