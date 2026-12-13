import type { Clock } from "~/shared/domain/ports/clock";
import { parseCalendarDate } from "~/shared/domain/value-objects/calendar-date";

const PERU_TIME_ZONE = "America/Lima";

const peruDateFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: PERU_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function createSystemClock(): Clock {
  return {
    today() {
      const parts = peruDateFormatter.formatToParts(new Date());
      const partValue = (type: Intl.DateTimeFormatPartTypes) =>
        parts.find((part) => part.type === type)?.value ?? "";
      return parseCalendarDate(`${partValue("year")}-${partValue("month")}-${partValue("day")}`);
    },
  };
}
