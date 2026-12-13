import type { CalendarDate } from "./calendar-date";

export type CalendarMonth = Readonly<{ year: number; month: number }>;

const MONTHS_PER_YEAR = 12;

export function monthOf({ year, month }: CalendarDate): CalendarMonth {
  return { year, month };
}

export function addMonths({ year, month }: CalendarMonth, offset: number): CalendarMonth {
  const monthIndex = year * MONTHS_PER_YEAR + (month - 1) + offset;
  return {
    year: Math.floor(monthIndex / MONTHS_PER_YEAR),
    month: (monthIndex % MONTHS_PER_YEAR) + 1,
  };
}
