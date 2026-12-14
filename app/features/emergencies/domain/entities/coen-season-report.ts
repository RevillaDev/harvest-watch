import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";

export type CoenSeasonReport = Readonly<{
  reportName: string;
  publishedOn: CalendarDate;
  seasonStartedOn: CalendarDate;
  emergencies: number;
  affectedPeople: number;
  homelessPeople: number;
  deaths: number;
  cropHectaresAffected: number;
  cropHectaresLost: number;
  documentUrl: string;
  transcribedOn: CalendarDate;
}>;
