import { z } from "zod";

const MONTH_DAY = z.string().regex(/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/);

export const rainfallNormalsRecordSchema = z.object({
  source: z.string().min(1),
  licence: z.string().min(1),
  period: z.object({ firstYear: z.number().int(), lastYear: z.number().int() }),
  generatedOn: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable(),
  method: z.string().min(1),
  departments: z.array(
    z.object({
      departmentCode: z.string().regex(/^\d{2}$/),
      latitude: z.number(),
      longitude: z.number(),
      dailyNormalMillimeters: z.record(MONTH_DAY, z.number().nonnegative()),
    }),
  ),
});
