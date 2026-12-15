import { z } from "zod";

const ISO_DATE = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const ubigeoRecordSchema = z.object({
  source: z.string().min(1),
  url: z.url(),
  publishedOn: ISO_DATE,
  retrievedOn: ISO_DATE,
  districts: z
    .array(
      z.object({
        code: z.string().regex(/^\d{6}$/),
        department: z.string().min(1),
        province: z.string().min(1),
        district: z.string().min(1),
      }),
    )
    .min(1),
});
