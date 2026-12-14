import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";
import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

export type DailyWeatherForecast = Readonly<{
  date: CalendarDate;
  precipitationMillimeters: number | null;
  precipitationProbabilityPercentage: number | null;
  minimumTemperatureCelsius: number | null;
  maximumTemperatureCelsius: number | null;
}>;

export type DepartmentWeatherForecast = Readonly<{
  departmentCode: string;
  days: readonly DailyWeatherForecast[];
}>;

export type PublishedWeatherForecast = Readonly<{
  departments: readonly DepartmentWeatherForecast[];
  provenance: DataProvenance;
}>;

export interface DailyWeatherForecastRepository {
  fetchDailyForecast(request: { days: number }): Promise<PublishedWeatherForecast>;
}
