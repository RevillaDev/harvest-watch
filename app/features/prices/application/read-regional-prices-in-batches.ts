import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";
import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

import type { RegionalPrices } from "./use-cases/get-regional-prices";

export type GetRegionalPrices = (input: {
  regionCode: string | null;
  today: CalendarDate;
}) => Promise<RegionalPrices>;

export async function readRegionalPricesInBatches({
  getRegionalPrices,
  regionCodes,
  regionsAtATime,
  today,
}: {
  getRegionalPrices: GetRegionalPrices;
  regionCodes: readonly string[];
  regionsAtATime: number;
  today: CalendarDate;
}): Promise<RegionalPrices[]> {
  const answered: RegionalPrices[] = [];
  for (let start = 0; start < regionCodes.length; start += regionsAtATime) {
    const batch = regionCodes.slice(start, start + regionsAtATime);
    const results = await Promise.allSettled(
      batch.map((regionCode) => getRegionalPrices({ regionCode, today })),
    );
    for (const result of results) {
      if (result.status === "fulfilled") answered.push(result.value);
    }
  }
  return answered;
}

export function earliestObservedProvenance(answered: readonly RegionalPrices[]): DataProvenance {
  return answered
    .map((regionalPrices) => regionalPrices.provenance)
    .reduce((earliest, provenance) =>
      dayNumber(provenance.observedAt) < dayNumber(earliest.observedAt) ? provenance : earliest,
    );
}

function dayNumber({ year, month, day }: CalendarDate): number {
  return year * 10_000 + month * 100 + day;
}
