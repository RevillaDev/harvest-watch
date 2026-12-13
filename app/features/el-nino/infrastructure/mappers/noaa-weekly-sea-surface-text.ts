import { type CalendarDate, parseCalendarDate } from "~/shared/domain/value-objects/calendar-date";
import { InvalidSourcePayloadError } from "~/shared/infrastructure/errors/invalid-source-payload-error";

import type { WeeklySeaSurfaceAnomaly } from "../../domain/entities/weekly-sea-surface-anomaly";
import { NOAA_CPC_SOURCE } from "../noaa-cpc-source";
import { noaaWeeklySeaSurfaceRowSchema } from "../schemas/noaa-weekly-sea-surface-row.schema";

export type NoaaWeeklySeaSurfaceDataset = {
  readings: WeeklySeaSurfaceAnomaly[];
  latestWeekCenter: CalendarDate;
};

type WeeklyRow = {
  weekCenter: CalendarDate;
  nino12TemperatureCelsius: number;
  nino12AnomalyCelsius: number;
  nino34TemperatureCelsius: number;
  nino34AnomalyCelsius: number;
};

const HEADER_LINE_COUNT = 4;
const VALUES_PER_ROW = 8;
const WEEK_ROW_PATTERN = /^\s*(\d{2})([A-Z]{3})(\d{4})\s+(.*?)\s*$/;
// A negative anomaly is written right after its temperature ("20.6-0.1"), so values are read by
// matching decimal numbers instead of splitting the row on spaces.
const DECIMAL_NUMBER_PATTERN = /-?\d+\.\d+/g;
const MONTH_ABBREVIATIONS = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
];

export function parseNoaaWeeklySeaSurfaceText(text: string): NoaaWeeklySeaSurfaceDataset {
  const rows = text
    .split("\n")
    .slice(HEADER_LINE_COUNT)
    .filter((line) => line.trim() !== "")
    .map(toWeeklyRow);

  const latestRow = rows.at(-1);
  if (!latestRow) {
    throw new InvalidSourcePayloadError(NOAA_CPC_SOURCE, "the weekly file has no weeks");
  }

  return {
    readings: rows.flatMap((row) => [
      {
        region: "nino-1-2",
        weekCenter: row.weekCenter,
        temperatureCelsius: row.nino12TemperatureCelsius,
        anomalyCelsius: row.nino12AnomalyCelsius,
      },
      {
        region: "nino-3-4",
        weekCenter: row.weekCenter,
        temperatureCelsius: row.nino34TemperatureCelsius,
        anomalyCelsius: row.nino34AnomalyCelsius,
      },
    ]),
    latestWeekCenter: latestRow.weekCenter,
  };
}

function toWeeklyRow(line: string): WeeklyRow {
  const unreadableWeek = new InvalidSourcePayloadError(
    NOAA_CPC_SOURCE,
    `unreadable week "${line.trim()}"`,
  );

  const match = WEEK_ROW_PATTERN.exec(line);
  if (!match) {
    throw unreadableWeek;
  }
  const [, day, monthAbbreviation, year, valuesText] = match;
  const values = valuesText.match(DECIMAL_NUMBER_PATTERN) ?? [];
  const hasOnlyNumbers = valuesText.replace(DECIMAL_NUMBER_PATTERN, "").trim() === "";
  if (!hasOnlyNumbers || values.length !== VALUES_PER_ROW) {
    throw unreadableWeek;
  }

  const month = String(MONTH_ABBREVIATIONS.indexOf(monthAbbreviation) + 1).padStart(2, "0");
  const [nino12Temperature, nino12Anomaly, , , nino34Temperature, nino34Anomaly] =
    values.map(Number);
  const parsed = noaaWeeklySeaSurfaceRowSchema.safeParse({
    weekCenterIsoDate: `${year}-${month}-${day}`,
    nino12TemperatureCelsius: nino12Temperature,
    nino12AnomalyCelsius: nino12Anomaly,
    nino34TemperatureCelsius: nino34Temperature,
    nino34AnomalyCelsius: nino34Anomaly,
  });
  if (!parsed.success) {
    throw unreadableWeek;
  }

  const { weekCenterIsoDate, ...regionTemperatures } = parsed.data;
  return { weekCenter: parseCalendarDate(weekCenterIsoDate), ...regionTemperatures };
}
