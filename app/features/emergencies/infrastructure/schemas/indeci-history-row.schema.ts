import { z } from "zod";

import { decimalAmount, name, wholeCount } from "./indeci-emergency-row.schema";

const SPANISH_MONTH_NAMES = [
  "ENERO",
  "FEBRERO",
  "MARZO",
  "ABRIL",
  "MAYO",
  "JUNIO",
  "JULIO",
  "AGOSTO",
  "SETIEMBRE",
  "OCTUBRE",
  "NOVIEMBRE",
  "DICIEMBRE",
] as const;

const DAY_FIRST_DATE = /^(\d{2})\/(\d{2})\/(\d{4})$/;
const MONTH_FIRST_SHORT_DATE = /^(\d{2})\/(\d{2})\/(\d{2})$/;

export const indeciHistoryRowSchema = z
  .object({
    "FECHA  DE LA EMER": z.string(),
    AÑO: z.string().regex(/^\d{4}$/),
    MES: z.enum(SPANISH_MONTH_NAMES),
    "COD. DISTRITO": z.string().regex(/^\d{6}$/),
    "DPTO.": name,
    "PROV.": name,
    "DIST.": name,
    PELIGRO: name,
    FALLECIDOS: wholeCount,
    DAMNIFICADOS: wholeCount,
    AFECTADOS: wholeCount,
    "HAS CULTIVO DESTRUIDO": decimalAmount,
    "HAS CULTIVO AFECTADO": decimalAmount,
    "CARRETERA DESTRUIDA KM": decimalAmount,
    "CARRETERA AFECTADA KM": decimalAmount,
  })
  .transform((row, context) => {
    const isoDate = toIsoDate(row["FECHA  DE LA EMER"]);
    const expectedYearAndMonth = `${row.AÑO}-${String(SPANISH_MONTH_NAMES.indexOf(row.MES) + 1).padStart(2, "0")}`;
    if (!isoDate || !z.iso.date().safeParse(isoDate).success) {
      context.addIssue({ code: "custom", message: `unreadable date ${row["FECHA  DE LA EMER"]}` });
      return z.NEVER;
    }
    if (!isoDate.startsWith(expectedYearAndMonth)) {
      context.addIssue({
        code: "custom",
        message: `date ${row["FECHA  DE LA EMER"]} is not in ${row.MES} ${row.AÑO}`,
      });
      return z.NEVER;
    }
    return { ...row, occurredOn: isoDate };
  });

export const INDECI_HISTORY_REQUIRED_COLUMNS = [
  "FECHA  DE LA EMER",
  "AÑO",
  "MES",
  "COD. DISTRITO",
  "DPTO.",
  "PROV.",
  "DIST.",
  "PELIGRO",
  "FALLECIDOS",
  "DAMNIFICADOS",
  "AFECTADOS",
  "HAS CULTIVO DESTRUIDO",
  "HAS CULTIVO AFECTADO",
  "CARRETERA DESTRUIDA KM",
  "CARRETERA AFECTADA KM",
];

export type IndeciHistoryRow = z.infer<typeof indeciHistoryRowSchema>;

function toIsoDate(text: string): string | null {
  const dayFirst = DAY_FIRST_DATE.exec(text);
  if (dayFirst) {
    const [, day, month, year] = dayFirst;
    return `${year}-${month}-${day}`;
  }
  const monthFirst = MONTH_FIRST_SHORT_DATE.exec(text);
  if (monthFirst) {
    const [, month, day, shortYear] = monthFirst;
    return `20${shortYear}-${month}-${day}`;
  }
  return null;
}
