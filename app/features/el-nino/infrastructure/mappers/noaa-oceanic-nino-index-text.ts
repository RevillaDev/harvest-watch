import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";
import { InvalidSourcePayloadError } from "~/shared/infrastructure/errors/invalid-source-payload-error";

import {
  ONI_SEASON_CODES,
  type OceanicNinoIndexSeason,
} from "../../domain/entities/oceanic-nino-index-season";
import { NOAA_CPC_SOURCE } from "../noaa-cpc-source";
import { noaaOceanicNinoIndexRowSchema } from "../schemas/noaa-oceanic-nino-index-row.schema";

export type NoaaOceanicNinoIndexDataset = {
  seasons: OceanicNinoIndexSeason[];
  latestSeasonEnd: CalendarDate;
};

const HEADER_LINE_COUNT = 1;
const FIELDS_PER_ROW = 4;
const MONTHS_PER_YEAR = 12;
const MONTHS_FROM_SEASON_START_TO_ITS_LAST_MONTH = 2;

export function parseNoaaOceanicNinoIndexText(text: string): NoaaOceanicNinoIndexDataset {
  const seasons = text
    .split("\n")
    .slice(HEADER_LINE_COUNT)
    .filter((line) => line.trim() !== "")
    .map(toSeason);

  const latestSeason = seasons.at(-1);
  if (!latestSeason) {
    throw new InvalidSourcePayloadError(NOAA_CPC_SOURCE, "the ONI file has no seasons");
  }
  return { seasons, latestSeasonEnd: lastDayOfSeason(latestSeason) };
}

function toSeason(line: string): OceanicNinoIndexSeason {
  const fields = line.trim().split(/\s+/);
  const [season, year, totalCelsius, anomalyCelsius] = fields;
  const parsed = noaaOceanicNinoIndexRowSchema.safeParse({
    season,
    year: Number(year),
    totalCelsius: Number(totalCelsius),
    anomalyCelsius: Number(anomalyCelsius),
  });
  if (fields.length !== FIELDS_PER_ROW || !parsed.success) {
    throw new InvalidSourcePayloadError(NOAA_CPC_SOURCE, `unreadable season "${line.trim()}"`);
  }
  return {
    season: parsed.data.season,
    year: parsed.data.year,
    anomalyCelsius: parsed.data.anomalyCelsius,
  };
}

// NOAA labels a season with the year of its middle month ("DJF 2026" runs Dec 2025 – Feb 2026,
// "NDJ 2025" runs Nov 2025 – Jan 2026), so the last month may fall in the next year.
function lastDayOfSeason({ season, year }: OceanicNinoIndexSeason): CalendarDate {
  const monthsFromJanuary =
    ONI_SEASON_CODES.indexOf(season) + MONTHS_FROM_SEASON_START_TO_ITS_LAST_MONTH;
  const lastMonthYear = year + Math.floor((monthsFromJanuary - 1) / MONTHS_PER_YEAR);
  const lastMonth = ((monthsFromJanuary - 1) % MONTHS_PER_YEAR) + 1;
  const lastDay = new Date(Date.UTC(lastMonthYear, lastMonth, 0)).getUTCDate();
  return { year: lastMonthYear, month: lastMonth, day: lastDay };
}
