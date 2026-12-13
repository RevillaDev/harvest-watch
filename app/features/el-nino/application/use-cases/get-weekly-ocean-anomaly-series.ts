import { type CalendarDate, countDaysBetween } from "~/shared/domain/value-objects/calendar-date";
import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

import type { WeeklySeaSurfaceAnomalyRepository } from "../../domain/ports/weekly-sea-surface-anomaly-repository";
import { NINO_REGIONS, type NinoRegion } from "../../domain/value-objects/nino-region";

export type WeeklyAnomalyPoint = Readonly<{
  weekCenter: CalendarDate;
  anomalyCelsius: number;
}>;

export type RegionAnomalySeries = Readonly<{
  region: NinoRegion;
  points: readonly WeeklyAnomalyPoint[];
}>;

export type WeeklyOceanAnomalySeries = Readonly<{
  series: readonly RegionAnomalySeries[];
  provenance: DataProvenance;
}>;

type Dependencies = {
  weeklyAnomalyRepository: WeeklySeaSurfaceAnomalyRepository;
};

export function makeGetWeeklyOceanAnomalySeries({ weeklyAnomalyRepository }: Dependencies) {
  return async function getWeeklyOceanAnomalySeries({
    year,
  }: {
    year: number;
  }): Promise<WeeklyOceanAnomalySeries> {
    const { readings, provenance } = await weeklyAnomalyRepository.fetchWeeklyAnomalies();

    const series = NINO_REGIONS.map((region) => ({
      region,
      points: readings
        .filter((reading) => reading.region === region && reading.weekCenter.year === year)
        .sort((earlier, later) => countDaysBetween(later.weekCenter, earlier.weekCenter))
        .map(({ weekCenter, anomalyCelsius }) => ({ weekCenter, anomalyCelsius })),
    }));

    return { series, provenance };
  };
}
