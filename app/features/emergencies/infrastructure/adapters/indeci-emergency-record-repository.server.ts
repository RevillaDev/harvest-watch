import type { Clock } from "~/shared/domain/ports/clock";
import { type CalendarDate, countDaysBetween } from "~/shared/domain/value-objects/calendar-date";
import { createDataProvenance } from "~/shared/domain/value-objects/data-provenance";
import type { HttpClient } from "~/shared/infrastructure/http/http-client";

import type { EmergencyRecord } from "../../domain/entities/emergency-record";
import type { EmergencyRecordRepository } from "../../domain/ports/emergency-record-repository";
import { INDECI_SOURCE } from "../mappers/indeci-csv";
import { parseIndeciEmergenciesCsv } from "../mappers/indeci-emergencies-csv";
import { parseIndeciHistoryCsv } from "../mappers/indeci-history-csv";

const INDECI_FILE_CHARSET = "iso-8859-1";

const PARSERS_BY_FILE_LAYOUT = {
  semester: parseIndeciEmergenciesCsv,
  history: parseIndeciHistoryCsv,
} satisfies Record<string, (text: string) => EmergencyRecord[]>;

export type IndeciFileLayout = keyof typeof PARSERS_BY_FILE_LAYOUT;

type Dependencies = {
  httpClient: HttpClient;
  clock: Clock;
  fileUrl: string;
  fileLayout: IndeciFileLayout;
};

type ParsedFile = Readonly<{ text: string; records: EmergencyRecord[]; lastDay: CalendarDate }>;

export function createIndeciEmergencyRecordRepository({
  httpClient,
  clock,
  fileUrl,
  fileLayout,
}: Dependencies): EmergencyRecordRepository {
  let lastParsedFile: ParsedFile | null = null;

  function parseOnce(text: string): ParsedFile {
    if (lastParsedFile?.text !== text) {
      const records = PARSERS_BY_FILE_LAYOUT[fileLayout](text);
      lastParsedFile = { text, records, lastDay: findLastDay(records) };
    }
    return lastParsedFile;
  }

  return {
    async fetchEmergencyRecords() {
      const text = await httpClient.getText(fileUrl, { fallbackCharset: INDECI_FILE_CHARSET });
      const { records, lastDay } = parseOnce(text);

      return {
        records,
        provenance: createDataProvenance({
          source: INDECI_SOURCE,
          observedAt: lastDay,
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
