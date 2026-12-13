import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";

export type RainRiskScenario = Readonly<{
  id: string;
  scope: string;
  validFrom: CalendarDate;
  validUntil: CalendarDate;
  documentUrl: string;
}>;
