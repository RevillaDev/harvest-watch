import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

import type { DailyRainfallNormal } from "../services/rainfall-totals";

export type DepartmentRainfallNormals = Readonly<{
  departmentCode: string;
  dailyNormals: readonly DailyRainfallNormal[];
}>;

export type RecordedRainfallNormals = Readonly<{
  period: Readonly<{ firstYear: number; lastYear: number }>;
  departments: readonly DepartmentRainfallNormals[];
  provenance: DataProvenance;
}>;

export interface RainfallNormalRepository {
  fetchRainfallNormals(): Promise<RecordedRainfallNormals>;
}
