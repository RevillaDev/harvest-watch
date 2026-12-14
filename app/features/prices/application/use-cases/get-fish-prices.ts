import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";
import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

import type { FishPrice } from "../../domain/entities/fish-price";
import type { FishPriceRepository } from "../../domain/ports/fish-price-repository";

export type ShownFishPrice = Pick<
  FishPrice,
  "species" | "market" | "marketLevel" | "pricePerKilogram"
>;

export type FishPricesBlock =
  | Readonly<{
      status: "available";
      data: Readonly<{
        prices: readonly ShownFishPrice[];
        documentUrl: string;
        provenance: DataProvenance;
      }>;
    }>
  | Readonly<{ status: "not-recorded" }>
  | Readonly<{ status: "unavailable" }>;

export function makeGetFishPrices({
  fishPriceRepository,
}: {
  fishPriceRepository: FishPriceRepository;
}) {
  return async function getFishPrices(): Promise<FishPricesBlock> {
    let recorded: readonly FishPrice[];
    try {
      recorded = await fishPriceRepository.fetchFishPrices();
    } catch {
      return { status: "unavailable" };
    }
    const [first] = recorded;
    if (!first) {
      return { status: "not-recorded" };
    }
    const latestDay = recorded
      .map((price) => price.observedOn)
      .reduce((last, date) => (dayNumber(date) > dayNumber(last) ? date : last));
    const latestPrices = recorded
      .filter((price) => dayNumber(price.observedOn) === dayNumber(latestDay))
      .sort(
        (firstPrice, secondPrice) => secondPrice.pricePerKilogram - firstPrice.pricePerKilogram,
      );
    const [reference] = latestPrices;
    if (!reference) {
      return { status: "not-recorded" };
    }

    return {
      status: "available",
      data: {
        prices: latestPrices.map(({ species, market, marketLevel, pricePerKilogram }) => ({
          species,
          market,
          marketLevel,
          pricePerKilogram,
        })),
        documentUrl: reference.documentUrl,
        provenance: {
          source: [...new Set(latestPrices.map((price) => price.source))].join(" · "),
          observedAt: latestDay,
          retrievedAt: reference.transcribedOn,
          kind: "official",
        },
      },
    };
  };
}

function dayNumber({ year, month, day }: CalendarDate): number {
  return year * 10_000 + month * 100 + day;
}
