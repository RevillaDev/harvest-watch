import {
  addDaysToDate,
  type CalendarDate,
  countDaysBetween,
  formatIsoDate,
} from "~/shared/domain/value-objects/calendar-date";

export type DailyRainfall = Readonly<{
  date: CalendarDate;
  precipitationMillimeters: number | null;
}>;

export function findLastDayWithRainfall(days: readonly DailyRainfall[]): CalendarDate | null {
  return [...days].reverse().find((day) => day.precipitationMillimeters !== null)?.date ?? null;
}

export function sumRainfallBetween(
  days: readonly DailyRainfall[],
  from: CalendarDate,
  until: CalendarDate,
): number | null {
  const rainfallByDate = new Map(days.map((day) => [formatIsoDate(day.date), day]));
  let total = 0;
  for (let offset = 0; offset <= countDaysBetween(from, until); offset++) {
    const precipitation = rainfallByDate.get(
      formatIsoDate(addDaysToDate(from, offset)),
    )?.precipitationMillimeters;
    if (precipitation === null || precipitation === undefined) {
      return null;
    }
    total += precipitation;
  }
  return total;
}

export function calculateMultipleOfNormal(
  rainfallMillimeters: number,
  normalMillimeters: number,
): number | null {
  return normalMillimeters === 0 ? null : rainfallMillimeters / normalMillimeters;
}
