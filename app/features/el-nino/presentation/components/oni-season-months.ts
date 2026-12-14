import type { StrongestElNinoEvents } from "../../application/use-cases/get-strongest-el-nino-events";
import { SHORT_MONTH_NAMES } from "./short-month-names";

type OniSeason = StrongestElNinoEvents["events"][number]["peakSeason"];
export type MonthOfYear = Readonly<{ year: number; month: number }>;

const MIDDLE_MONTH_OF_SEASON: Record<OniSeason["season"], number> = {
  DJF: 1,
  JFM: 2,
  FMA: 3,
  MAM: 4,
  AMJ: 5,
  MJJ: 6,
  JJA: 7,
  JAS: 8,
  ASO: 9,
  SON: 10,
  OND: 11,
  NDJ: 12,
};

// An ONI season is labelled with the year of its middle month: DJF 1983 runs from December 1982
// to February 1983.
function monthOfSeason({ season, year }: OniSeason, offsetFromMiddle: number): MonthOfYear {
  const monthIndex = MIDDLE_MONTH_OF_SEASON[season] - 1 + offsetFromMiddle;
  const yearOffset = Math.floor(monthIndex / 12);
  return { year: year + yearOffset, month: monthIndex - yearOffset * 12 + 1 };
}

export function firstMonthOf(season: OniSeason): MonthOfYear {
  return monthOfSeason(season, -1);
}

export function lastMonthOf(season: OniSeason): MonthOfYear {
  return monthOfSeason(season, 1);
}

export function formatMonth({ year, month }: MonthOfYear): string {
  return `${SHORT_MONTH_NAMES[month - 1]} ${year}`;
}

export function formatMonthRange(start: MonthOfYear, end: MonthOfYear): string {
  const startLabel =
    start.year === end.year ? SHORT_MONTH_NAMES[start.month - 1] : formatMonth(start);
  return `${startLabel} – ${formatMonth(end)}`;
}

export function formatYearSpan(start: MonthOfYear, end: MonthOfYear): string {
  if (start.year === end.year) {
    return String(start.year);
  }
  return `${start.year}-${String(end.year).slice(-2)}`;
}
