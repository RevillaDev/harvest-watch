import { z } from "zod";

export const sisapPriceTextSchema = z
  .string()
  .regex(/^(\d+(\.\d+)?)?$/)
  .transform((text) => (text === "" ? null : Number(text)));

export const sisapUnitSchema = z.object({
  name: z.string().min(1),
  kilograms: z.coerce.number().positive(),
});

export const sisapYearTextSchema = z.coerce.number().int().min(1997).max(2100);
