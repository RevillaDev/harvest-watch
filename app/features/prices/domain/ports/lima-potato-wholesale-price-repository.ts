import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";
import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

export type DailyPricePerKilogram = Readonly<{
  date: CalendarDate;
  pricePerKilogram: number | null;
}>;

export type VarietyDailyPrices = Readonly<{
  varietyName: string;
  days: readonly DailyPricePerKilogram[];
}>;

export type PublishedDailyPotatoPrices = Readonly<{
  varieties: readonly VarietyDailyPrices[];
  provenance: DataProvenance;
}>;

export interface LimaPotatoWholesalePriceRepository {
  fetchDailyPotatoPrices(): Promise<PublishedDailyPotatoPrices>;
}
