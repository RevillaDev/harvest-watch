import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";
import type { CalendarMonth } from "~/shared/domain/value-objects/calendar-month";
import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

import type {
  DailyPricePerKilogram,
  LimaPotatoWholesalePriceRepository,
} from "../../domain/ports/lima-potato-wholesale-price-repository";

export type PricedDay = Readonly<{ date: CalendarDate; pricePerKilogram: number }>;

export type LimaPotatoVarietyPrices = Readonly<{
  name: string;
  monthlyAverages: readonly (number | null)[];
  latestPrice: PricedDay | null;
  highestPrice: PricedDay | null;
}>;

export type LimaPotatoPrices = Readonly<{
  year: number;
  months: readonly CalendarMonth[];
  firstDay: CalendarDate;
  lastDay: CalendarDate;
  varieties: readonly LimaPotatoVarietyPrices[];
  provenance: DataProvenance;
}>;

export type LimaPotatoPricesBlock =
  Readonly<{ status: "available"; data: LimaPotatoPrices }> | Readonly<{ status: "unavailable" }>;

type Dependencies = {
  limaPotatoWholesalePriceRepository: LimaPotatoWholesalePriceRepository;
};

export function makeGetLimaPotatoPrices({ limaPotatoWholesalePriceRepository }: Dependencies) {
  return async function getLimaPotatoPrices(): Promise<LimaPotatoPricesBlock> {
    await limaPotatoWholesalePriceRepository.fetchDailyPotatoPrices();
    return { status: "unavailable" };
  };
}

export type { DailyPricePerKilogram };
