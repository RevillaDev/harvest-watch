import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";
import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

import type { DailyRainfall } from "../services/rainfall-totals";

export type DepartmentDailyRainfall = Readonly<{
  departmentCode: string;
  days: readonly DailyRainfall[];
}>;

export type PublishedDailyRainfall = Readonly<{
  departments: readonly DepartmentDailyRainfall[];
  provenance: DataProvenance;
}>;

export interface DailyRainfallRepository {
  fetchDailyRainfall(period: {
    from: CalendarDate;
    until: CalendarDate;
  }): Promise<PublishedDailyRainfall>;
}
