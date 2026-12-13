import { z } from "zod";

import { ONI_SEASON_CODES } from "../../domain/entities/oceanic-nino-index-season";

export const noaaOceanicNinoIndexRowSchema = z.object({
  season: z.enum(ONI_SEASON_CODES),
  year: z.number().int().min(1950).max(2100),
  totalCelsius: z.number().min(15).max(35),
  anomalyCelsius: z.number().min(-5).max(5),
});

export type NoaaOceanicNinoIndexRow = z.infer<typeof noaaOceanicNinoIndexRowSchema>;
