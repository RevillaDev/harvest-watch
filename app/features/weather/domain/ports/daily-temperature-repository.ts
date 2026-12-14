import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";
import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

export type DailyTemperature = Readonly<{
  date: CalendarDate;
  minimumTemperatureCelsius: number | null;
  maximumTemperatureCelsius: number | null;
}>;

export type DepartmentDailyTemperatures = Readonly<{
  departmentCode: string;
  days: readonly DailyTemperature[];
}>;

export type PublishedDailyTemperatures = Readonly<{
  departments: readonly DepartmentDailyTemperatures[];
  provenance: DataProvenance;
}>;

export interface DailyTemperatureRepository {
  fetchDailyTemperatures(period: {
    from: CalendarDate;
    until: CalendarDate;
  }): Promise<PublishedDailyTemperatures>;
}
