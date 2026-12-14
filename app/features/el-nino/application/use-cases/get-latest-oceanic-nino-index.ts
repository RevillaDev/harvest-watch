import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

import type { OceanicNinoIndexSeason } from "../../domain/entities/oceanic-nino-index-season";
import type { OceanicNinoIndexRepository } from "../../domain/ports/oceanic-nino-index-repository";
import { type ElNinoEvent, findElNinoEvents } from "../../domain/services/find-el-nino-events";

export type LatestOceanicNinoIndex = Readonly<{
  latestSeason: OceanicNinoIndexSeason;
  strongestPastEvents: readonly ElNinoEvent[];
  provenance: DataProvenance;
}>;

type Dependencies = {
  oceanicNinoIndexRepository: OceanicNinoIndexRepository;
};

export function makeGetLatestOceanicNinoIndex({ oceanicNinoIndexRepository }: Dependencies) {
  return async function getLatestOceanicNinoIndex({
    strongestPastEventCount,
  }: {
    strongestPastEventCount: number;
  }): Promise<LatestOceanicNinoIndex> {
    const { seasons, provenance } = await oceanicNinoIndexRepository.fetchSeasons();
    const latestSeason = seasons.at(-1);
    if (!latestSeason) {
      throw new Error("NOAA published no ONI season");
    }

    const pastEvents = findElNinoEvents(seasons).filter((event) => !event.isOngoing);
    const strongestPastEvents = [...pastEvents]
      .sort(
        (weaker, stronger) => stronger.peakSeason.anomalyCelsius - weaker.peakSeason.anomalyCelsius,
      )
      .slice(0, strongestPastEventCount);

    return {
      latestSeason,
      strongestPastEvents: pastEvents.filter((event) => strongestPastEvents.includes(event)),
      provenance,
    };
  };
}
