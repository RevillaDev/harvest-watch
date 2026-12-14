import { parseCalendarDate } from "~/shared/domain/value-objects/calendar-date";
import { InvalidSourcePayloadError } from "~/shared/infrastructure/errors/invalid-source-payload-error";

import type { RiverAlertRepository } from "../../domain/ports/river-alert-repository";
import { riverAlertsRecordSchema } from "../schemas/season-records.schema";

const RECORD_NAME = "river-alerts.json";

export function createRecordedRiverAlertRepository({
  record,
}: {
  record: unknown;
}): RiverAlertRepository {
  return {
    async fetchRiverAlerts() {
      const parsed = riverAlertsRecordSchema.safeParse(record);
      if (!parsed.success) {
        throw new InvalidSourcePayloadError(RECORD_NAME, parsed.error.message);
      }
      return parsed.data.alerts.map((alert) => ({
        ...alert,
        observedOn: parseCalendarDate(alert.observedOn),
        transcribedOn: parseCalendarDate(alert.transcribedOn),
      }));
    },
  };
}
