export type CalendarDate = Readonly<{
  year: number;
  month: number;
  day: number;
}>;

export class InvalidCalendarDateError extends Error {
  constructor(text: string) {
    super(`Invalid calendar date: "${text}"`);
    this.name = "InvalidCalendarDateError";
  }
}

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const MILLISECONDS_PER_DAY = 86_400_000;

export function parseCalendarDate(text: string): CalendarDate {
  const match = ISO_DATE_PATTERN.exec(text);
  if (!match) {
    throw new InvalidCalendarDateError(text);
  }

  const date = { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
  if (!existsInCalendar(date)) {
    throw new InvalidCalendarDateError(text);
  }
  return date;
}

export function countDaysBetween(from: CalendarDate, to: CalendarDate): number {
  return Math.round((toUtcMilliseconds(to) - toUtcMilliseconds(from)) / MILLISECONDS_PER_DAY);
}

export function formatIsoDate(date: CalendarDate): string {
  const month = String(date.month).padStart(2, "0");
  const day = String(date.day).padStart(2, "0");
  return `${date.year}-${month}-${day}`;
}

export function addDaysToDate(date: CalendarDate, days: number): CalendarDate {
  return fromUtcMilliseconds(toUtcMilliseconds(date) + days * MILLISECONDS_PER_DAY);
}

export function moveDateToYear(date: CalendarDate, year: number): CalendarDate {
  const movedDate = { ...date, year };
  return existsInCalendar(movedDate) ? movedDate : { year, month: date.month, day: date.day - 1 };
}

function fromUtcMilliseconds(milliseconds: number): CalendarDate {
  const utcDate = new Date(milliseconds);
  return {
    year: utcDate.getUTCFullYear(),
    month: utcDate.getUTCMonth() + 1,
    day: utcDate.getUTCDate(),
  };
}

function existsInCalendar(date: CalendarDate): boolean {
  const utcDate = new Date(toUtcMilliseconds(date));
  return (
    utcDate.getUTCFullYear() === date.year &&
    utcDate.getUTCMonth() + 1 === date.month &&
    utcDate.getUTCDate() === date.day
  );
}

function toUtcMilliseconds(date: CalendarDate): number {
  return Date.UTC(date.year, date.month - 1, date.day);
}
