import { type CalendarDate, countDaysBetween } from "~/shared/domain/value-objects/calendar-date";

import type { WeeklySeaSurfaceAnomaly } from "../entities/weekly-sea-surface-anomaly";
import type { NinoRegion } from "../value-objects/nino-region";

export type LatestWeeklyAnomaly = Readonly<{
  region: NinoRegion;
  weekCenter: CalendarDate;
  anomalyCelsius: number;
  changeFromPreviousWeekCelsius: number | null;
  changeFromFourWeeksAgo: Readonly<{ weekCenter: CalendarDate; changeCelsius: number }> | null;
}>;

const DAYS_PER_WEEK = 7;

export function summarizeLatestWeek(
  readings: readonly WeeklySeaSurfaceAnomaly[],
  region: NinoRegion,
): LatestWeeklyAnomaly | null {
  const regionReadings = readings
    .filter((reading) => reading.region === region)
    .sort((earlier, later) => countDaysBetween(later.weekCenter, earlier.weekCenter));

  const latest = regionReadings.at(-1);
  if (!latest) {
    return null;
  }

  const previous = regionReadings.at(-2);
  const isPreviousWeekAvailable =
    previous !== undefined &&
    countDaysBetween(previous.weekCenter, latest.weekCenter) === DAYS_PER_WEEK;

  return {
    region,
    weekCenter: latest.weekCenter,
    anomalyCelsius: latest.anomalyCelsius,
    changeFromPreviousWeekCelsius: isPreviousWeekAvailable
      ? roundToTenth(latest.anomalyCelsius - previous.anomalyCelsius)
      : null,
    changeFromFourWeeksAgo: null,
  };
}

function roundToTenth(celsius: number): number {
  return Math.round(celsius * 10) / 10;
}
