import type { CalendarDate } from "../value-objects/calendar-date";

export interface Clock {
  today(): CalendarDate;
}
