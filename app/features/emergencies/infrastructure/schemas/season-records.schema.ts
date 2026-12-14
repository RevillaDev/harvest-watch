import { z } from "zod";

import { RIVER_ALERT_LEVELS } from "../../domain/entities/river-alert";

const ISO_DATE = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const COUNT = z.number().int().nonnegative();
const HECTARES = z.number().nonnegative();

export const coenSeasonReportsRecordSchema = z.object({
  reports: z.array(
    z.object({
      reportName: z.string().min(1),
      publishedOn: ISO_DATE,
      seasonStartedOn: ISO_DATE,
      emergencies: COUNT,
      affectedPeople: COUNT,
      homelessPeople: COUNT,
      deaths: COUNT,
      cropHectaresAffected: HECTARES,
      cropHectaresLost: HECTARES,
      documentUrl: z.url(),
      transcribedOn: ISO_DATE,
    }),
  ),
});

export const riverAlertsRecordSchema = z.object({
  alerts: z.array(
    z.object({
      riverName: z.string().min(1),
      stationName: z.string().min(1),
      departmentCode: z.string().regex(/^\d{2}$/),
      alertLevel: z.enum(RIVER_ALERT_LEVELS),
      levelMeters: z.number().nullable(),
      flowCubicMetersPerSecond: z.number().nonnegative().nullable(),
      observedOn: ISO_DATE,
      documentUrl: z.url(),
      transcribedOn: ISO_DATE,
    }),
  ),
});
