import { parseCalendarDate } from "~/shared/domain/value-objects/calendar-date";
import { createDataProvenance } from "~/shared/domain/value-objects/data-provenance";
import { InvalidSourcePayloadError } from "~/shared/infrastructure/errors/invalid-source-payload-error";

import type { RainfallNormalRepository } from "../../domain/ports/rainfall-normal-repository";
import { rainfallNormalsRecordSchema } from "../schemas/rainfall-normals-record.schema";

const RECORD_NAME = "rainfall-average-2020-2025.json";

type Dependencies = {
  record: unknown;
};

export function createRecordedRainfallNormalRepository({
  record,
}: Dependencies): RainfallNormalRepository {
  return {
    async fetchRainfallNormals() {
      const parsed = rainfallNormalsRecordSchema.safeParse(record);
      if (!parsed.success) {
        throw new InvalidSourcePayloadError(RECORD_NAME, parsed.error.message);
      }
      const { source, period, generatedOn, departments } = parsed.data;
      const endOfPeriod = { year: period.lastYear, month: 12, day: 31 };

      return {
        period,
        departments: departments.map((department) => ({
          departmentCode: department.departmentCode,
          dailyNormals: Object.entries(department.dailyNormalMillimeters)
            .sort(([first], [second]) => first.localeCompare(second))
            .map(([monthDay, millimeters]) => ({
              month: Number(monthDay.slice(0, 2)),
              day: Number(monthDay.slice(3)),
              millimeters,
            })),
        })),
        provenance: createDataProvenance({
          source,
          observedAt: endOfPeriod,
          retrievedAt: generatedOn ? parseCalendarDate(generatedOn) : endOfPeriod,
          kind: "calculated",
        }),
      };
    },
  };
}
