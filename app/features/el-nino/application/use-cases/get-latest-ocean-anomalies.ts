import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";
import { type DataProvenance, isDataStale } from "~/shared/domain/value-objects/data-provenance";

import type { WeeklySeaSurfaceAnomalyRepository } from "../../domain/ports/weekly-sea-surface-anomaly-repository";
import {
  type LatestWeeklyAnomaly,
  summarizeLatestWeek,
} from "../../domain/services/summarize-latest-week";
import { NINO_REGIONS } from "../../domain/value-objects/nino-region";

export type LatestOceanAnomalies = Readonly<{
  regions: readonly LatestWeeklyAnomaly[];
  provenance: DataProvenance;
  isStale: boolean;
}>;

const WEEKLY_ANOMALY_MAX_AGE_IN_DAYS = 14;

type Dependencies = {
  weeklyAnomalyRepository: WeeklySeaSurfaceAnomalyRepository;
};

export function makeGetLatestOceanAnomalies({ weeklyAnomalyRepository }: Dependencies) {
  return async function getLatestOceanAnomalies({
    today,
  }: {
    today: CalendarDate;
  }): Promise<LatestOceanAnomalies> {
    const { readings, provenance } = await weeklyAnomalyRepository.fetchWeeklyAnomalies();

    const regions = NINO_REGIONS.map((region) => summarizeLatestWeek(readings, region)).filter(
      (summary): summary is LatestWeeklyAnomaly => summary !== null,
    );

    return {
      regions,
      provenance,
      isStale: isDataStale(provenance, { today, maxAgeInDays: WEEKLY_ANOMALY_MAX_AGE_IN_DAYS }),
    };
  };
}
