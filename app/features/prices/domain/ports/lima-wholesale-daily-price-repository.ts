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

export type PublishedDailyPrices = Readonly<{
  varieties: readonly VarietyDailyPrices[];
  provenance: DataProvenance;
}>;

export type LimaWholesaleCrop = "potato" | "lemon";

export interface LimaWholesaleDailyPriceRepository {
  fetchDailyPrices(crop: LimaWholesaleCrop): Promise<PublishedDailyPrices>;
}
