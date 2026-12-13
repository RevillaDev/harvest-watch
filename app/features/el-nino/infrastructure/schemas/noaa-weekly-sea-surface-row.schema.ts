import { z } from "zod";

const seaSurfaceTemperatureCelsius = z.number().min(0).max(40);
const seaSurfaceAnomalyCelsius = z.number().min(-10).max(10);

export const noaaWeeklySeaSurfaceRowSchema = z.object({
  weekCenterIsoDate: z.iso.date(),
  nino12TemperatureCelsius: seaSurfaceTemperatureCelsius,
  nino12AnomalyCelsius: seaSurfaceAnomalyCelsius,
  nino34TemperatureCelsius: seaSurfaceTemperatureCelsius,
  nino34AnomalyCelsius: seaSurfaceAnomalyCelsius,
});

export type NoaaWeeklySeaSurfaceRow = z.infer<typeof noaaWeeklySeaSurfaceRowSchema>;
