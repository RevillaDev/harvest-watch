import { formatShortDate } from "~/shared/lib/format-date";

import type { AffectedZones } from "../application/use-cases/get-affected-zones";
import { SHORT_MONTH_NAMES } from "./short-month-names";

type EmergencyPeriod = AffectedZones["period"];

export function formatPeriodRange({ from, until }: EmergencyPeriod): string {
  return `${formatStartOf({ from, until })} – ${formatShortDate(until)}`;
}

export function formatPeriodBetween({ from, until }: EmergencyPeriod): string {
  return `entre el ${formatStartOf({ from, until })} y el ${formatShortDate(until)}`;
}

function formatStartOf({ from, until }: EmergencyPeriod): string {
  return from.year === until.year
    ? `${from.day} ${SHORT_MONTH_NAMES[from.month - 1]}`
    : formatShortDate(from);
}
