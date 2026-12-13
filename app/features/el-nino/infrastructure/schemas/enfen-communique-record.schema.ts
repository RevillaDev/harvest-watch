import { z } from "zod";

import {
  COASTAL_EVENT_MAGNITUDES,
  ENFEN_ALERT_STATUSES,
} from "../../domain/entities/enfen-communique";

const calendarMonthText = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);

const magnitudeOutlookPeriodSchema = z
  .object({
    from: calendarMonthText,
    until: calendarMonthText,
    magnitude: z.enum(COASTAL_EVENT_MAGNITUDES),
  })
  .refine((period) => period.from <= period.until, {
    message: "a magnitude period must not end before it starts",
  });

const enfenCommuniqueRecordSchema = z
  .object({
    number: z.number().int().positive(),
    year: z.number().int().min(1990).max(2100),
    publishedOn: z.iso.date(),
    alertStatus: z.enum(ENFEN_ALERT_STATUSES),
    magnitudeOutlook: z.array(magnitudeOutlookPeriodSchema),
    nextCommuniqueOn: z.iso.date().nullable(),
    documentUrl: z.url({ protocol: /^https$/ }),
    transcribedOn: z.iso.date(),
  })
  .refine((communique) => communique.transcribedOn >= communique.publishedOn, {
    message: "a communiqué cannot be transcribed before it was published",
  });

export const enfenCommuniqueRecordsSchema = z.object({
  communiques: z.array(enfenCommuniqueRecordSchema),
});

export type EnfenCommuniqueRecord = z.infer<typeof enfenCommuniqueRecordSchema>;
