import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";
import type { CalendarMonth } from "~/shared/domain/value-objects/calendar-month";

export const ENFEN_ALERT_STATUSES = [
  "no-activo",
  "vigilancia-el-nino-costero",
  "alerta-el-nino-costero",
  "vigilancia-la-nina-costera",
  "alerta-la-nina-costera",
] as const;

export type EnfenAlertStatus = (typeof ENFEN_ALERT_STATUSES)[number];

export const COASTAL_EVENT_MAGNITUDES = ["debil", "moderada", "fuerte", "extraordinaria"] as const;

export type CoastalEventMagnitude = (typeof COASTAL_EVENT_MAGNITUDES)[number];

export type MagnitudeOutlookPeriod = Readonly<{
  from: CalendarMonth;
  until: CalendarMonth;
  magnitude: CoastalEventMagnitude;
}>;

export type EnfenCommunique = Readonly<{
  number: number;
  year: number;
  publishedOn: CalendarDate;
  alertStatus: EnfenAlertStatus;
  magnitudeOutlook: readonly MagnitudeOutlookPeriod[];
  nextCommuniqueOn: CalendarDate | null;
  documentUrl: string;
}>;
