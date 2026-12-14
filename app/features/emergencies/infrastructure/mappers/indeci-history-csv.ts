import { parseCalendarDate } from "~/shared/domain/value-objects/calendar-date";

import type { EmergencyRecord } from "../../domain/entities/emergency-record";
import { toDepartmentName } from "../../domain/value-objects/department-name";
import {
  INDECI_HISTORY_REQUIRED_COLUMNS,
  type IndeciHistoryRow,
  indeciHistoryRowSchema,
} from "../schemas/indeci-history-row.schema";
import { parseIndeciCsvRows, toProperName, toSentence } from "./indeci-csv";

export function parseIndeciHistoryCsv(text: string): EmergencyRecord[] {
  return parseIndeciCsvRows(text, indeciHistoryRowSchema, INDECI_HISTORY_REQUIRED_COLUMNS).map(
    toEmergencyRecord,
  );
}

function toEmergencyRecord(row: IndeciHistoryRow): EmergencyRecord {
  return {
    occurredOn: parseCalendarDate(row.occurredOn),
    districtUbigeo: row["COD. DISTRITO"],
    department: toDepartmentName(toProperName(row["DPTO."])),
    province: toProperName(row["PROV."]),
    district: toProperName(row["DIST."]),
    hazard: toSentence(row.PELIGRO),
    hazardCatalogue: "grouped",
    deaths: row.FALLECIDOS,
    homelessPeople: row.DAMNIFICADOS,
    affectedPeople: row.AFECTADOS,
    cropHectaresDestroyed: row["HAS CULTIVO DESTRUIDO"],
    cropHectaresAffected: row["HAS CULTIVO AFECTADO"],
    roadKilometersDestroyed: row["CARRETERA DESTRUIDA KM"],
    roadKilometersAffected: row["CARRETERA AFECTADA KM"],
  };
}
