import { z } from "zod";

const ISO_DATE = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const cropProductionRecordSchema = z.object({
  entries: z.array(
    z
      .object({
        departmentCode: z.string().regex(/^\d{2}$/),
        cropName: z.string().min(1),
        cropType: z.string().min(1),
        campaign: z.string().min(1),
        departmentProductionTonnes: z.number().nonnegative(),
        nationalProductionTonnes: z.number().positive(),
        harvestMonths: z.array(z.number().int().min(1).max(12)),
        dataUpdatedOn: ISO_DATE,
        dashboardUrl: z.url(),
        transcribedOn: ISO_DATE,
      })
      .refine((entry) => entry.departmentProductionTonnes <= entry.nationalProductionTonnes, {
        message: "the department cannot produce more than the country",
      }),
  ),
});
