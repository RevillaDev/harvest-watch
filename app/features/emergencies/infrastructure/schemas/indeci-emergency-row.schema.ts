import { z } from "zod";

const SHORT_US_DATE = /^(\d{2})\/(\d{2})\/(\d{2})$/;

const shortUsDate = z
  .string()
  .regex(SHORT_US_DATE)
  .transform((text) => {
    const [, month, day, shortYear] = SHORT_US_DATE.exec(text) ?? [];
    return `20${shortYear}-${month}-${day}`;
  })
  .pipe(z.iso.date());

export const wholeCount = z
  .string()
  .regex(/^\d+$/)
  .transform((text) => Number(text));

export const decimalAmount = z
  .string()
  .regex(/^\d+(\.\d+)?$/)
  .transform((text) => Number(text));

export const name = z.string().trim().min(1);

export const indeciEmergencyRowSchema = z.object({
  "FECHA DE EMERGENCIA": shortUsDate,
  COD_UBIGEO: z.string().regex(/^\d{6}$/),
  DEP: name,
  PROV: name,
  DIST: name,
  PELIGRO: name,
  FALLECIDOS: wholeCount,
  DAMNIFICADOS: wholeCount,
  AFECTADOS: wholeCount,
  "HAS CULTIVO DESTRUIDO": decimalAmount,
  "HAS CULTIVO AFECTADO": decimalAmount,
  "CARRETERA DESTRUIDA KM": decimalAmount,
  "CARRETERA AFECTADA KM": decimalAmount,
});

export const INDECI_REQUIRED_COLUMNS = Object.keys(indeciEmergencyRowSchema.shape);

export type IndeciEmergencyRow = z.infer<typeof indeciEmergencyRowSchema>;
