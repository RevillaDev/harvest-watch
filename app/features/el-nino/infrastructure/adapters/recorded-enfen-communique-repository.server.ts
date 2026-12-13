import { parseCalendarDate } from "~/shared/domain/value-objects/calendar-date";
import type { CalendarMonth } from "~/shared/domain/value-objects/calendar-month";
import { createDataProvenance } from "~/shared/domain/value-objects/data-provenance";
import { InvalidSourcePayloadError } from "~/shared/infrastructure/errors/invalid-source-payload-error";

import type { EnfenCommunique } from "../../domain/entities/enfen-communique";
import type {
  EnfenCommuniqueRepository,
  RecordedEnfenCommunique,
} from "../../domain/ports/enfen-communique-repository";
import {
  type EnfenCommuniqueRecord,
  enfenCommuniqueRecordsSchema,
} from "../schemas/enfen-communique-record.schema";

const ENFEN_SOURCE = "ENFEN";

type Dependencies = {
  records: unknown;
};

export function createRecordedEnfenCommuniqueRepository({
  records,
}: Dependencies): EnfenCommuniqueRepository {
  return {
    async fetchLatestCommunique() {
      const latest = findLatest(parseRecords(records));
      return latest ? toRecordedCommunique(latest) : null;
    },
  };
}

function parseRecords(records: unknown): EnfenCommuniqueRecord[] {
  const result = enfenCommuniqueRecordsSchema.safeParse(records);
  if (!result.success) {
    throw new InvalidSourcePayloadError(ENFEN_SOURCE, result.error.message);
  }
  return result.data.communiques;
}

function findLatest(communiques: EnfenCommuniqueRecord[]): EnfenCommuniqueRecord | undefined {
  return [...communiques].sort(
    (earlier, later) => earlier.year - later.year || earlier.number - later.number,
  )[communiques.length - 1];
}

function toRecordedCommunique(record: EnfenCommuniqueRecord): RecordedEnfenCommunique {
  const communique: EnfenCommunique = {
    number: record.number,
    year: record.year,
    publishedOn: parseCalendarDate(record.publishedOn),
    alertStatus: record.alertStatus,
    magnitudeOutlook: record.magnitudeOutlook.map((period) => ({
      from: parseCalendarMonth(period.from),
      until: parseCalendarMonth(period.until),
      magnitude: period.magnitude,
    })),
    nextCommuniqueOn: record.nextCommuniqueOn ? parseCalendarDate(record.nextCommuniqueOn) : null,
    documentUrl: record.documentUrl,
  };

  return {
    communique,
    provenance: createDataProvenance({
      source: `ENFEN, Comunicado Oficial N.° ${String(record.number).padStart(2, "0")}-${record.year}`,
      observedAt: communique.publishedOn,
      retrievedAt: parseCalendarDate(record.transcribedOn),
      kind: "official",
    }),
  };
}

function parseCalendarMonth(text: string): CalendarMonth {
  const [year, month] = text.split("-").map(Number);
  return { year, month };
}
