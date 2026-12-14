import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";

export type EmergencyRecord = Readonly<{
  occurredOn: CalendarDate;
  department: string;
  hazard: string;
  deaths: number;
  homelessPeople: number;
  affectedPeople: number;
  cropHectaresDestroyed: number;
  cropHectaresAffected: number;
  roadKilometersDestroyed: number;
  roadKilometersAffected: number;
}>;
