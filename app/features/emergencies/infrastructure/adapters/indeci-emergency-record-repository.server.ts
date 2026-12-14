import type { Clock } from "~/shared/domain/ports/clock";
import { type CalendarDate, countDaysBetween } from "~/shared/domain/value-objects/calendar-date";
import { createDataProvenance } from "~/shared/domain/value-objects/data-provenance";
import type { HttpClient } from "~/shared/infrastructure/http/http-client";

import type { EmergencyRecord } from "../../domain/entities/emergency-record";
import type { EmergencyRecordRepository } from "../../domain/ports/emergency-record-repository";
import { INDECI_SOURCE, parseIndeciEmergenciesCsv } from "../mappers/indeci-emergencies-csv";

const INDECI_FILE_CHARSET = "iso-8859-1";

type Dependencies = {
  httpClient: HttpClient;
  clock: Clock;
  fileUrl: string;
};

export function createIndeciEmergencyRecordRepository({
  httpClient,
  clock,
  fileUrl,
}: Dependencies): EmergencyRecordRepository {
  return {
    async fetchEmergencyRecords() {
      const text = await httpClient.getText(fileUrl, { fallbackCharset: INDECI_FILE_CHARSET });
      const records = parseIndeciEmergenciesCsv(text);

      return {
        records,
        provenance: createDataProvenance({
          source: INDECI_SOURCE,
          observedAt: findLastDay(records),
          retrievedAt: clock.today(),
          kind: "official",
        }),
      };
    },
  };
}

function findLastDay(records: EmergencyRecord[]): CalendarDate {
  return records
    .map((record) => record.occurredOn)
    .reduce((latest, day) => (countDaysBetween(latest, day) > 0 ? day : latest));
}
