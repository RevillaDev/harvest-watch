import { z } from "zod";

const FRUTIDATA_DATE = /^(\d{2})\/(\d{2})\/(\d{2}|\d{4})(?: \(\d+\))?$/;
const TWO_DIGIT_YEAR_CENTURY = 2000;

const frutidataDate = z
  .string()
  .regex(FRUTIDATA_DATE)
  .transform((text) => {
    const [, day, month, year] = FRUTIDATA_DATE.exec(text) ?? [];
    return {
      year: year.length === 2 ? TWO_DIGIT_YEAR_CENTURY + Number(year) : Number(year),
      month: Number(month),
      day: Number(day),
    };
  });

const frutidataPrice = z.union([
  z.null().transform(() => null),
  z.literal("").transform(() => null),
  z
    .string()
    .regex(/^(\d+(\.\d+)?|\.\d+)$/)
    .transform((text) => Number(text)),
]);

export const frutidataCropResponseSchema = z.object({
  graficosPorCategoria: z.record(
    z.string(),
    z.array(
      z.object({
        txt_titulo: z.string(),
        txt_fuente: z.string(),
        data: z.array(z.unknown()),
      }),
    ),
  ),
});

export const frutidataDailyPointsSchema = z.array(
  z.object({
    txt_etiqueta_valor: frutidataDate,
    can_valor: frutidataPrice,
    txt_nombre_serie: z.string(),
  }),
);
