import { formatShortDate } from "~/shared/lib/format-date";

type Day = Readonly<{ year: number; month: number; day: number }>;

export function formatDayRange(from: Day, until: Day): string {
  const untilLabel = formatShortDate(until);
  const fromLabel =
    from.year === until.year
      ? formatShortDate(from).replace(` ${from.year}`, "")
      : formatShortDate(from);
  return `del ${fromLabel} al ${untilLabel}`;
}
