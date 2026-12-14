import { parseCalendarDate } from "~/shared/domain/value-objects/calendar-date";
import { InvalidSourcePayloadError } from "~/shared/infrastructure/errors/invalid-source-payload-error";

import type { EmergencyRecord } from "../../domain/entities/emergency-record";
import {
  INDECI_REQUIRED_COLUMNS,
  type IndeciEmergencyRow,
  indeciEmergencyRowSchema,
} from "../schemas/indeci-emergency-row.schema";

export const INDECI_SOURCE = "INDECI, datos abiertos";

const SEPARATOR = ";";
const LOWERCASE_NAME_WORDS = new Set(["de", "del"]);

export function parseIndeciEmergenciesCsv(text: string): EmergencyRecord[] {
  const [headerLine, ...rowLines] = text.split(/\r?\n/).filter((line) => line.trim() !== "");
  const columns = (headerLine ?? "").split(SEPARATOR).map((column) => column.trim());
  const missingColumns = INDECI_REQUIRED_COLUMNS.filter((column) => !columns.includes(column));
  if (missingColumns.length > 0) {
    throw new InvalidSourcePayloadError(
      INDECI_SOURCE,
      `missing columns ${missingColumns.join(", ")}`,
    );
  }
  if (rowLines.length === 0) {
    throw new InvalidSourcePayloadError(INDECI_SOURCE, "the file has no emergency");
  }

  return rowLines.map((line, index) => toEmergencyRecord(parseRow(columns, line, index + 2)));
}

function parseRow(columns: string[], line: string, lineNumber: number): IndeciEmergencyRow {
  const cells = line.split(SEPARATOR);
  if (cells.length !== columns.length) {
    throw new InvalidSourcePayloadError(
      INDECI_SOURCE,
      `line ${lineNumber} has ${cells.length} cells`,
    );
  }
  const row = indeciEmergencyRowSchema.safeParse(
    Object.fromEntries(columns.map((column, index) => [column, cells[index]])),
  );
  if (!row.success) {
    throw new InvalidSourcePayloadError(INDECI_SOURCE, `line ${lineNumber}: ${row.error.message}`);
  }
  return row.data;
}

function toEmergencyRecord(row: IndeciEmergencyRow): EmergencyRecord {
  return {
    occurredOn: parseCalendarDate(row["FECHA DE EMERGENCIA"]),
    districtUbigeo: row.COD_UBIGEO,
    department: toProperName(row.DEP),
    province: toProperName(row.PROV),
    district: toProperName(row.DIST),
    hazard: toSentence(row.PELIGRO),
    deaths: row.FALLECIDOS,
    homelessPeople: row.DAMNIFICADOS,
    affectedPeople: row.AFECTADOS,
    cropHectaresDestroyed: row["HAS CULTIVO DESTRUIDO"],
    cropHectaresAffected: row["HAS CULTIVO AFECTADO"],
    roadKilometersDestroyed: row["CARRETERA DESTRUIDA KM"],
    roadKilometersAffected: row["CARRETERA AFECTADA KM"],
  };
}

function toProperName(capitalizedName: string): string {
  return capitalizedName
    .toLocaleLowerCase("es")
    .split(/\s+/)
    .map((word, index) =>
      index > 0 && LOWERCASE_NAME_WORDS.has(word) ? word : capitalizeFirstLetter(word),
    )
    .join(" ");
}

function toSentence(capitalizedText: string): string {
  return capitalizeFirstLetter(capitalizedText.toLocaleLowerCase("es").replace(/\s+/g, " "));
}

function capitalizeFirstLetter(text: string): string {
  return text.charAt(0).toLocaleUpperCase("es") + text.slice(1);
}
