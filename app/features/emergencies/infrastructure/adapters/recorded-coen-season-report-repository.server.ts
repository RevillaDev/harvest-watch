import { parseCalendarDate } from "~/shared/domain/value-objects/calendar-date";
import { InvalidSourcePayloadError } from "~/shared/infrastructure/errors/invalid-source-payload-error";

import type { CoenSeasonReportRepository } from "../../domain/ports/coen-season-report-repository";
import { coenSeasonReportsRecordSchema } from "../schemas/season-records.schema";

const RECORD_NAME = "coen-season-reports.json";

export function createRecordedCoenSeasonReportRepository({
  record,
}: {
  record: unknown;
}): CoenSeasonReportRepository {
  return {
    async fetchSeasonReports() {
      const parsed = coenSeasonReportsRecordSchema.safeParse(record);
      if (!parsed.success) {
        throw new InvalidSourcePayloadError(RECORD_NAME, parsed.error.message);
      }
      return parsed.data.reports.map((report) => ({
        ...report,
        publishedOn: parseCalendarDate(report.publishedOn),
        seasonStartedOn: parseCalendarDate(report.seasonStartedOn),
        transcribedOn: parseCalendarDate(report.transcribedOn),
      }));
    },
  };
}
