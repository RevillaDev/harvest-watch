import { type CalendarDate, countDaysBetween } from "~/shared/domain/value-objects/calendar-date";
import { type CalendarMonth, monthOf } from "~/shared/domain/value-objects/calendar-month";
import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

import type { EnfenCommunique } from "../../domain/entities/enfen-communique";
import type { EnfenCommuniqueRepository } from "../../domain/ports/enfen-communique-repository";
import {
  type CurrentMagnitude,
  findCurrentMagnitude,
  findExpectedEnd,
} from "../../domain/services/find-current-magnitude";

export type EnfenStatus =
  | Readonly<{
      status: "recorded";
      communique: EnfenCommunique;
      provenance: DataProvenance;
      currentMagnitude: CurrentMagnitude | null;
      expectedEnd: CalendarMonth | null;
      isPossiblyOutdated: boolean;
    }>
  | Readonly<{ status: "not-recorded" }>;

const DAYS_BETWEEN_COMMUNIQUES = 16;

type Dependencies = {
  enfenCommuniqueRepository: EnfenCommuniqueRepository;
};

export function makeGetEnfenStatus({ enfenCommuniqueRepository }: Dependencies) {
  return async function getEnfenStatus({ today }: { today: CalendarDate }): Promise<EnfenStatus> {
    const recorded = await enfenCommuniqueRepository.fetchLatestCommunique();
    if (!recorded) {
      return { status: "not-recorded" };
    }

    return {
      status: "recorded",
      communique: recorded.communique,
      provenance: recorded.provenance,
      currentMagnitude: findCurrentMagnitude(recorded.communique.magnitudeOutlook, monthOf(today)),
      expectedEnd: findExpectedEnd(recorded.communique.magnitudeOutlook),
      isPossiblyOutdated: isPossiblyOutdated(recorded.communique, today),
    };
  };
}

function isPossiblyOutdated(communique: EnfenCommunique, today: CalendarDate): boolean {
  if (communique.nextCommuniqueOn) {
    return countDaysBetween(communique.nextCommuniqueOn, today) > 0;
  }
  return countDaysBetween(communique.publishedOn, today) > DAYS_BETWEEN_COMMUNIQUES;
}
