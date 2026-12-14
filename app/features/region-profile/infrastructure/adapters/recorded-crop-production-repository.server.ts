import { parseCalendarDate } from "~/shared/domain/value-objects/calendar-date";
import { InvalidSourcePayloadError } from "~/shared/infrastructure/errors/invalid-source-payload-error";

import type { CropProductionRepository } from "../../domain/ports/crop-production-repository";
import { cropProductionRecordSchema } from "../schemas/crop-production-record.schema";

const RECORD_NAME = "siea-crop-production.json";

export function createRecordedCropProductionRepository({
  record,
}: {
  record: unknown;
}): CropProductionRepository {
  return {
    async fetchCropProduction() {
      const parsed = cropProductionRecordSchema.safeParse(record);
      if (!parsed.success) {
        throw new InvalidSourcePayloadError(RECORD_NAME, parsed.error.message);
      }
      return parsed.data.entries.map((entry) => ({
        ...entry,
        dataUpdatedOn: parseCalendarDate(entry.dataUpdatedOn),
        transcribedOn: parseCalendarDate(entry.transcribedOn),
      }));
    },
  };
}
