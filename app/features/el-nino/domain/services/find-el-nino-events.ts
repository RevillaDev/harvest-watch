import type { OceanicNinoIndexSeason } from "../entities/oceanic-nino-index-season";

export type ElNinoEvent = Readonly<{
  firstSeason: OceanicNinoIndexSeason;
  lastSeason: OceanicNinoIndexSeason;
  peakSeason: OceanicNinoIndexSeason;
  isOngoing: boolean;
}>;

const EL_NINO_THRESHOLD_CELSIUS = 0.5;
const MINIMUM_CONSECUTIVE_WARM_SEASONS = 5;

export function findElNinoEvents(seasons: readonly OceanicNinoIndexSeason[]): ElNinoEvent[] {
  const latestSeason = seasons.at(-1);
  return splitIntoWarmRuns(seasons)
    .filter((run) => run.length >= MINIMUM_CONSECUTIVE_WARM_SEASONS)
    .map((run) => toElNinoEvent(run, latestSeason));
}

function splitIntoWarmRuns(seasons: readonly OceanicNinoIndexSeason[]): OceanicNinoIndexSeason[][] {
  const runs: OceanicNinoIndexSeason[][] = [];
  let currentRun: OceanicNinoIndexSeason[] = [];

  for (const season of seasons) {
    if (season.anomalyCelsius >= EL_NINO_THRESHOLD_CELSIUS) {
      currentRun.push(season);
      continue;
    }
    if (currentRun.length > 0) {
      runs.push(currentRun);
      currentRun = [];
    }
  }

  if (currentRun.length > 0) {
    runs.push(currentRun);
  }
  return runs;
}

function toElNinoEvent(
  run: readonly OceanicNinoIndexSeason[],
  latestSeason: OceanicNinoIndexSeason | undefined,
): ElNinoEvent {
  const [firstSeason] = run;
  const lastSeason = run[run.length - 1];
  const peakSeason = run.reduce((peak, season) =>
    season.anomalyCelsius > peak.anomalyCelsius ? season : peak,
  );

  return { firstSeason, lastSeason, peakSeason, isOngoing: lastSeason === latestSeason };
}
