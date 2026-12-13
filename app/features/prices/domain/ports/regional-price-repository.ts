import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";
import type { CalendarMonth } from "~/shared/domain/value-objects/calendar-month";
import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

export type MarketLevel = "wholesale" | "retail";

export type PublishedUnit = Readonly<{ name: string; kilograms: number }>;

export type VarietyMonthlyPrices = Readonly<{
  varietyCode: string;
  varietyName: string;
  marketLevel: MarketLevel;
  unit: PublishedUnit;
  monthlyPrices: readonly Readonly<{ month: CalendarMonth; price: number | null }>[];
}>;

export type MonthlyPriceQuery = Readonly<{
  regionCode: string;
  productCodes: readonly string[];
  months: readonly CalendarMonth[];
  today: CalendarDate;
}>;

export type PublishedMonthlyPrices = Readonly<{
  varieties: readonly VarietyMonthlyPrices[];
  provenance: DataProvenance;
}>;

export interface RegionalPriceRepository {
  fetchMonthlyPrices(query: MonthlyPriceQuery): Promise<PublishedMonthlyPrices>;
}
