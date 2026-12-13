import { z } from "zod";

const sigridDateTime = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/)
  .refine((text) => z.iso.date().safeParse(text.slice(0, 10)).success);

export const sigridRainRiskScenarioRowSchema = z
  .object({
    id: z.string().regex(/^\d+$/),
    inicio_vigencia: sigridDateTime,
    fin_vigencia: sigridDateTime,
    ambito: z.string().trim().min(1),
    id_documento: z.string().regex(/^\d+$/),
  })
  .refine((row) => row.inicio_vigencia.slice(0, 10) <= row.fin_vigencia.slice(0, 10), {
    message: "a scenario must not end before it starts",
  });

export const sigridRainRiskScenarioListSchema = z.object({
  data: z.array(z.unknown()),
});

export type SigridRainRiskScenarioRow = z.infer<typeof sigridRainRiskScenarioRowSchema>;
