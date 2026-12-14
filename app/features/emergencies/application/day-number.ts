import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";

export function dayNumber({ year, month, day }: CalendarDate): number {
  return year * 10_000 + month * 100 + day;
}
