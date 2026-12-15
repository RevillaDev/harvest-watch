import { parseCalendarDate } from "~/shared/domain/value-objects/calendar-date";
import { createDataProvenance } from "~/shared/domain/value-objects/data-provenance";
import { InvalidSourcePayloadError } from "~/shared/infrastructure/errors/invalid-source-payload-error";

import type { UbigeoPlaceRepository } from "../../domain/ports/ubigeo-place-repository";
import { ubigeoRecordSchema } from "../schemas/ubigeo-record.schema";

const RECORD_NAME = "inei-ubigeo-2022.json";

export function createRecordedUbigeoPlaceRepository({
  record,
}: {
  record: unknown;
}): UbigeoPlaceRepository {
  return {
    async fetchDistricts() {
      const parsed = ubigeoRecordSchema.safeParse(record);
      if (!parsed.success) {
        throw new InvalidSourcePayloadError(RECORD_NAME, parsed.error.message);
      }
      return {
        districts: parsed.data.districts.map(({ code, department, province, district }) => ({
          code,
          departmentName: department,
          provinceName: province,
          districtName: district,
        })),
        provenance: createDataProvenance({
          source: parsed.data.source,
          observedAt: parseCalendarDate(parsed.data.publishedOn),
          retrievedAt: parseCalendarDate(parsed.data.retrievedOn),
          kind: "official",
        }),
      };
    },
  };
}
