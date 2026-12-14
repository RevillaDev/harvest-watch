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

export type DailyRainfallNormal = Readonly<{
  month: number;
  day: number;
  millimeters: number;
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

export function sumNormalRainfallBetween(
  dailyNormals: readonly DailyRainfallNormal[],
  from: CalendarDate,
  until: CalendarDate,
): number | null {
  const normalsByMonthDay = new Map(
    dailyNormals.map((normal) => [`${normal.month}-${normal.day}`, normal.millimeters]),
  );
  let total = 0;
  for (let offset = 0; offset <= countDaysBetween(from, until); offset++) {
    const date = addDaysToDate(from, offset);
    const millimeters = normalsByMonthDay.get(`${date.month}-${date.day}`);
    if (millimeters === undefined) {
      return null;
    }
    total += millimeters;
  }
  return total;
}
