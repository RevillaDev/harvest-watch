import type { CalendarMonth } from "~/shared/domain/value-objects/calendar-month";
import { addMonths } from "~/shared/domain/value-objects/calendar-month";

import type { CoastalEventMagnitude, MagnitudeOutlookPeriod } from "../entities/enfen-communique";

export type CurrentMagnitude = Readonly<{
  magnitude: CoastalEventMagnitude;
  until: CalendarMonth;
}>;

export function findCurrentMagnitude(
  outlook: readonly MagnitudeOutlookPeriod[],
  month: CalendarMonth,
): CurrentMagnitude | null {
  const currentPeriod = outlook.find((period) => isWithin(month, period));
  if (!currentPeriod) {
    return null;
  }

  let until = currentPeriod.until;
  for (;;) {
    const nextPeriod = outlook.find(
      (period) =>
        period.magnitude === currentPeriod.magnitude &&
        monthIndex(period.from) === monthIndex(addMonths(until, 1)),
    );
    if (!nextPeriod) {
      return { magnitude: currentPeriod.magnitude, until };
    }
    until = nextPeriod.until;
  }
}

export function findExpectedEnd(outlook: readonly MagnitudeOutlookPeriod[]): CalendarMonth | null {
  return outlook.reduce<CalendarMonth | null>(
    (latest, { until }) => (latest && monthIndex(latest) >= monthIndex(until) ? latest : until),
    null,
  );
}

function isWithin(month: CalendarMonth, { from, until }: MagnitudeOutlookPeriod): boolean {
  return monthIndex(from) <= monthIndex(month) && monthIndex(month) <= monthIndex(until);
}

function monthIndex({ year, month }: CalendarMonth): number {
  return year * 12 + month;
}
