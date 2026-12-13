import {
  createDataProvenance,
  type DataProvenance,
} from "~/shared/domain/value-objects/data-provenance";

import type { OceanicNinoIndexRepository } from "../../domain/ports/oceanic-nino-index-repository";
import { type ElNinoEvent, findElNinoEvents } from "../../domain/services/find-el-nino-events";

export type StrongestElNinoEvents = Readonly<{
  events: readonly ElNinoEvent[];
  provenance: DataProvenance;
}>;

type Dependencies = {
  oceanicNinoIndexRepository: OceanicNinoIndexRepository;
};

export function makeGetStrongestElNinoEvents({ oceanicNinoIndexRepository }: Dependencies) {
  return async function getStrongestElNinoEvents({
    strongestPastEventCount,
  }: {
    strongestPastEventCount: number;
  }): Promise<StrongestElNinoEvents> {
    const { seasons, provenance } = await oceanicNinoIndexRepository.fetchSeasons();
    const events = findElNinoEvents(seasons);

    const strongestPastEvents = events
      .filter((event) => !event.isOngoing)
      .sort(
        (weaker, stronger) => stronger.peakSeason.anomalyCelsius - weaker.peakSeason.anomalyCelsius,
      )
      .slice(0, strongestPastEventCount);
    const selectedEvents = new Set([
      ...strongestPastEvents,
      ...events.filter((event) => event.isOngoing),
    ]);

    return {
      events: events.filter((event) => selectedEvents.has(event)),
      provenance: createDataProvenance({ ...provenance, kind: "calculated" }),
    };
  };
}
