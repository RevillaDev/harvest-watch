import type { z } from "zod";

import { InvalidSourcePayloadError } from "~/shared/infrastructure/errors/invalid-source-payload-error";

export const INDECI_SOURCE = "INDECI, datos abiertos";

const SEPARATOR = ";";
const LOWERCASE_NAME_WORDS = new Set(["de", "del"]);

export function parseIndeciCsvRows<Row>(
  text: string,
  rowSchema: z.ZodType<Row>,
  requiredColumns: readonly string[],
): Row[] {
  const [headerLine, ...rowLines] = text.split(/\r?\n/).filter((line) => line.trim() !== "");
  const columns = (headerLine ?? "").split(SEPARATOR).map((column) => column.trim());
  const missingColumns = requiredColumns.filter((column) => !columns.includes(column));
  if (missingColumns.length > 0) {
    throw new InvalidSourcePayloadError(
      INDECI_SOURCE,
      `missing columns ${missingColumns.join(", ")}`,
    );
  }
  if (rowLines.length === 0) {
    throw new InvalidSourcePayloadError(INDECI_SOURCE, "the file has no emergency");
  }

  return rowLines.map((line, index) => parseRow(rowSchema, columns, line, index + 2));
}

export function toProperName(capitalizedName: string): string {
  return capitalizedName
    .toLocaleLowerCase("es")
    .split(/\s+/)
    .map((word, index) =>
      index > 0 && LOWERCASE_NAME_WORDS.has(word) ? word : capitalizeFirstLetter(word),
    )
    .join(" ");
}

export function toSentence(capitalizedText: string): string {
  return capitalizeFirstLetter(capitalizedText.toLocaleLowerCase("es").replace(/\s+/g, " "));
}

function parseRow<Row>(
  rowSchema: z.ZodType<Row>,
  columns: string[],
  line: string,
  lineNumber: number,
): Row {
  const cells = line.split(SEPARATOR);
  if (cells.length !== columns.length) {
    throw new InvalidSourcePayloadError(
      INDECI_SOURCE,
      `line ${lineNumber} has ${cells.length} cells`,
    );
  }
  const row = rowSchema.safeParse(
    Object.fromEntries(columns.map((column, index) => [column, cells[index]])),
  );
  if (!row.success) {
    throw new InvalidSourcePayloadError(INDECI_SOURCE, `line ${lineNumber}: ${row.error.message}`);
  }
  return row.data;
}

function capitalizeFirstLetter(text: string): string {
  return text.charAt(0).toLocaleUpperCase("es") + text.slice(1);
}
