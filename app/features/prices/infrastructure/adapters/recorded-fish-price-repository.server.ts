import { parseCalendarDate } from "~/shared/domain/value-objects/calendar-date";
import { InvalidSourcePayloadError } from "~/shared/infrastructure/errors/invalid-source-payload-error";

import type { FishPriceRepository } from "../../domain/ports/fish-price-repository";
import { fishPriceRecordSchema } from "../schemas/fish-price-record.schema";

const RECORD_NAME = "fish-prices.json";

export function createRecordedFishPriceRepository({
  record,
}: {
  record: unknown;
}): FishPriceRepository {
  return {
    async fetchFishPrices() {
      const parsed = fishPriceRecordSchema.safeParse(record);
      if (!parsed.success) {
        throw new InvalidSourcePayloadError(RECORD_NAME, parsed.error.message);
      }
      return parsed.data.entries.map((entry) => ({
        ...entry,
        observedOn: parseCalendarDate(entry.observedOn),
        transcribedOn: parseCalendarDate(entry.transcribedOn),
      }));
    },
  };
}
