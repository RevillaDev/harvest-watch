import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";

export const RIVER_ALERT_LEVELS = ["red", "orange", "yellow"] as const;

export type RiverAlertLevel = (typeof RIVER_ALERT_LEVELS)[number];

export type RiverAlert = Readonly<{
  riverName: string;
  stationName: string;
  departmentCode: string;
  alertLevel: RiverAlertLevel;
  levelMeters: number | null;
  flowCubicMetersPerSecond: number | null;
  observedOn: CalendarDate;
  documentUrl: string;
  transcribedOn: CalendarDate;
}>;
