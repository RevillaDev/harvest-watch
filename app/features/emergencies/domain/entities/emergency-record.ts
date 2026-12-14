import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";

export type EmergencyRecord = Readonly<{
  occurredOn: CalendarDate;
  districtUbigeo: string;
  department: string;
  province: string;
  district: string;
  hazard: string;
  deaths: number;
  homelessPeople: number;
  affectedPeople: number;
  cropHectaresDestroyed: number;
  cropHectaresAffected: number;
  roadKilometersDestroyed: number;
  roadKilometersAffected: number;
}>;
