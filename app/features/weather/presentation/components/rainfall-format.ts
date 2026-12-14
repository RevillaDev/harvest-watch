import { formatShortDate } from "~/shared/lib/format-date";
import { formatDecimal } from "~/shared/lib/format-decimal";

type Day = Readonly<{ year: number; month: number; day: number }>;

export function formatRainfall(millimeters: number): string {
  return formatDecimal(millimeters, millimeters < 1 && millimeters > 0 ? 1 : 0);
}

export function formatMultipleOfNormal(multiple: number): string {
  return formatDecimal(multiple, multiple < 10 ? 1 : 0);
}

export function formatDateRange(from: Day, until: Day): string {
  const untilLabel = formatShortDate(until);
  if (from.year !== until.year) {
    return `Del ${formatShortDate(from)} al ${untilLabel}`;
  }
  const fromLabel =
    from.month === until.month
      ? String(from.day)
      : formatShortDate(from).replace(` ${from.year}`, "");
  return `Del ${fromLabel} al ${untilLabel}`;
}
