export const ONI_SEASON_CODES = [
  "DJF",
  "JFM",
  "FMA",
  "MAM",
  "AMJ",
  "MJJ",
  "JJA",
  "JAS",
  "ASO",
  "SON",
  "OND",
  "NDJ",
] as const;

export type OniSeasonCode = (typeof ONI_SEASON_CODES)[number];

export type OceanicNinoIndexSeason = Readonly<{
  season: OniSeasonCode;
  year: number;
  anomalyCelsius: number;
}>;
