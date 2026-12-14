import type { CalendarMonth } from "~/shared/domain/value-objects/calendar-month";
import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

export type MonthlyConsumerPrices = Readonly<{
  month: CalendarMonth;
  twelveMonthInflationPercentage: number | null;
  foodAndBeveragesIndex: number | null;
}>;

export type PublishedConsumerPrices = Readonly<{
  months: readonly MonthlyConsumerPrices[];
  provenance: DataProvenance;
}>;

export interface LimaConsumerPriceRepository {
  fetchMonthlyConsumerPrices(range: {
    from: CalendarMonth;
    until: CalendarMonth;
  }): Promise<PublishedConsumerPrices>;
}
