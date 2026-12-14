import { parseCalendarDate } from "~/shared/domain/value-objects/calendar-date";

import type { EmergencyRecord } from "../../domain/entities/emergency-record";
import {
  INDECI_REQUIRED_COLUMNS,
  type IndeciEmergencyRow,
  indeciEmergencyRowSchema,
} from "../schemas/indeci-emergency-row.schema";
import { parseIndeciCsvRows, toProperName, toSentence } from "./indeci-csv";

export { INDECI_SOURCE } from "./indeci-csv";

export function parseIndeciEmergenciesCsv(text: string): EmergencyRecord[] {
  return parseIndeciCsvRows(text, indeciEmergencyRowSchema, INDECI_REQUIRED_COLUMNS).map(
    toEmergencyRecord,
  );
}

function toEmergencyRecord(row: IndeciEmergencyRow): EmergencyRecord {
  return {
    occurredOn: parseCalendarDate(row["FECHA DE EMERGENCIA"]),
    districtUbigeo: row.COD_UBIGEO,
    department: toProperName(row.DEP),
    province: toProperName(row.PROV),
    district: toProperName(row.DIST),
    hazard: toSentence(row.PELIGRO),
    hazardCatalogue: "detailed",
    deaths: row.FALLECIDOS,
    homelessPeople: row.DAMNIFICADOS,
    affectedPeople: row.AFECTADOS,
    cropHectaresDestroyed: row["HAS CULTIVO DESTRUIDO"],
    cropHectaresAffected: row["HAS CULTIVO AFECTADO"],
    roadKilometersDestroyed: row["CARRETERA DESTRUIDA KM"],
    roadKilometersAffected: row["CARRETERA AFECTADA KM"],
  };
}
