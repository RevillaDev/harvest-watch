import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";

export type CropProduction = Readonly<{
  departmentCode: string;
  cropName: string;
  cropType: string;
  campaign: string;
  departmentProductionTonnes: number;
  nationalProductionTonnes: number;
  harvestMonths: readonly number[];
  dataUpdatedOn: CalendarDate;
  dashboardUrl: string;
  transcribedOn: CalendarDate;
}>;
