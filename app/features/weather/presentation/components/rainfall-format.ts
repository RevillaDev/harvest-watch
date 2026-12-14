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
  const fromLabel =
    from.year === until.year
      ? formatShortDate(from).replace(` ${from.year}`, "")
      : formatShortDate(from);
  return `Del ${fromLabel} al ${formatShortDate(until)}`;
}
