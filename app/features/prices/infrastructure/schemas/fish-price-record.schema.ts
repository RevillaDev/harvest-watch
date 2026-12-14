import { z } from "zod";

const ISO_DATE = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const fishPriceRecordSchema = z.object({
  entries: z.array(
    z.object({
      species: z.string().min(1),
      market: z.string().min(1),
      marketLevel: z.enum(["wholesale", "retail"]),
      pricePerKilogram: z.number().positive(),
      observedOn: ISO_DATE,
      source: z.string().min(1),
      documentUrl: z.url(),
      transcribedOn: ISO_DATE,
    }),
  ),
});
