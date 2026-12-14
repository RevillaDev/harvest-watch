import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";
import type { CalendarMonth } from "~/shared/domain/value-objects/calendar-month";
import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

import type {
  LimaPotatoWholesalePriceRepository,
  PublishedDailyPotatoPrices,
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

const SHOWN_VARIETIES = [
  { sourceName: "Papa Amarilla", name: "Amarilla" },
  { sourceName: "Papa Canchan", name: "Canchán" },
  { sourceName: "Papa Blanca", name: "Blanca" },
] as const;

type Dependencies = {
  limaPotatoWholesalePriceRepository: LimaPotatoWholesalePriceRepository;
};

export function makeGetLimaPotatoPrices({ limaPotatoWholesalePriceRepository }: Dependencies) {
  return async function getLimaPotatoPrices(): Promise<LimaPotatoPricesBlock> {
    let published: PublishedDailyPotatoPrices;
    try {
      published = await limaPotatoWholesalePriceRepository.fetchDailyPotatoPrices();
    } catch {
      return { status: "unavailable" };
    }

    const lastDay = published.provenance.observedAt;
    const year = lastDay.year;
    const months = Array.from({ length: lastDay.month }, (_, index) => ({
      year,
      month: index + 1,
    }));
    const shownVarieties = SHOWN_VARIETIES.flatMap(({ sourceName, name }) => {
      const variety = published.varieties.find(
        (publishedVariety) => publishedVariety.varietyName === sourceName,
      );
      return variety ? [{ name, pricedDays: pricedDaysOfYear(variety.days, year) }] : [];
    });
    const firstDay = earliestOf(shownVarieties.flatMap(({ pricedDays }) => pricedDays));
    if (!firstDay) {
      return { status: "unavailable" };
    }

    return {
      status: "available",
      data: {
        year,
        months,
        firstDay,
        lastDay,
        varieties: shownVarieties.map(({ name, pricedDays }) => ({
          name,
          monthlyAverages: months.map(({ month }) =>
            averageOf(pricedDays.filter((day) => day.date.month === month)),
          ),
          latestPrice: pricedDays.at(-1) ?? null,
          highestPrice: highestOf(pricedDays),
        })),
        provenance: { ...published.provenance, kind: "calculated" },
      },
    };
  };
}

function pricedDaysOfYear(
  days: PublishedDailyPotatoPrices["varieties"][number]["days"],
  year: number,
): PricedDay[] {
  return days.flatMap(({ date, pricePerKilogram }) =>
    date.year === year && pricePerKilogram !== null ? [{ date, pricePerKilogram }] : [],
  );
}

function averageOf(days: readonly PricedDay[]): number | null {
  if (days.length === 0) {
    return null;
  }
  return days.reduce((total, day) => total + day.pricePerKilogram, 0) / days.length;
}

function highestOf(days: readonly PricedDay[]): PricedDay | null {
  return days.reduce<PricedDay | null>(
    (highest, day) =>
      highest === null || day.pricePerKilogram > highest.pricePerKilogram ? day : highest,
    null,
  );
}

function earliestOf(days: readonly PricedDay[]): CalendarDate | null {
  return days.reduce<CalendarDate | null>(
    (earliest, { date }) =>
      earliest === null || dayNumber(date) < dayNumber(earliest) ? date : earliest,
    null,
  );
}

function dayNumber({ year, month, day }: CalendarDate): number {
  return year * 10_000 + month * 100 + day;
}
