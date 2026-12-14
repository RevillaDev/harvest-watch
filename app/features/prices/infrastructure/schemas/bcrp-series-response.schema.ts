import { z } from "zod";

const BCRP_MONTH_ABBREVIATIONS = [
  "Ene",
  "Feb",
  "Mar",
  "Abr",
  "May",
  "Jun",
  "Jul",
  "Ago",
  "Sep",
  "Oct",
  "Nov",
  "Dic",
] as const;

const BCRP_MONTH = new RegExp(`^(${BCRP_MONTH_ABBREVIATIONS.join("|")})\\.(\\d{4})$`);
const NOT_AVAILABLE = "n.d.";

const bcrpMonth = z
  .string()
  .regex(BCRP_MONTH)
  .transform((text) => {
    const [, abbreviation, year] = BCRP_MONTH.exec(text) ?? [];
    return {
      year: Number(year),
      month:
        BCRP_MONTH_ABBREVIATIONS.indexOf(
          abbreviation as (typeof BCRP_MONTH_ABBREVIATIONS)[number],
        ) + 1,
    };
  });

const bcrpValue = z.union([
  z.literal(NOT_AVAILABLE).transform(() => null),
  z
    .string()
    .regex(/^-?\d+(\.\d+)?$/)
    .transform((text) => Number(text)),
]);

export const bcrpSeriesResponseSchema = z.object({
  config: z.object({
    series: z.array(z.object({ name: z.string() })),
  }),
  periods: z.array(
    z.object({
      name: bcrpMonth,
      values: z.array(bcrpValue),
    }),
  ),
});

export type BcrpSeriesResponse = z.infer<typeof bcrpSeriesResponseSchema>;
