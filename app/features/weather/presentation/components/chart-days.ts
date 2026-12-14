import { formatShortDate } from "~/shared/lib/format-date";

export type Day = Readonly<{ year: number; month: number; day: number }>;

const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;

export function dayKey({ year, month, day }: Day): string {
  return `${year}-${month}-${day}`;
}

export function daysBetween(from: Day, until: Day): number {
  return Math.round((toUtc(until) - toUtc(from)) / DAY_IN_MILLISECONDS);
}

export function addDays(date: Day, days: number): Day {
  const moved = new Date(toUtc(date) + days * DAY_IN_MILLISECONDS);
  return { year: moved.getUTCFullYear(), month: moved.getUTCMonth() + 1, day: moved.getUTCDate() };
}

export function formatShortDay(date: Day): string {
  return formatShortDate(date).replace(` ${date.year}`, "");
}

export function lowercaseFirst(text: string): string {
  return text.charAt(0).toLocaleLowerCase("es") + text.slice(1);
}

function toUtc({ year, month, day }: Day): number {
  return Date.UTC(year, month - 1, day);
}
