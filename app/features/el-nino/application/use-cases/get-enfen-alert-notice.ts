import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";
import { monthOf } from "~/shared/domain/value-objects/calendar-month";

import type { EnfenAlertStatus } from "../../domain/entities/enfen-communique";
import {
  type CurrentMagnitude,
  findCurrentMagnitude,
} from "../../domain/services/find-current-magnitude";
import type { EnfenStatus } from "./get-enfen-status";

export type EnfenAlertNotice = Readonly<{
  alertStatus: Exclude<EnfenAlertStatus, "no-activo">;
  communiqueNumber: number;
  communiqueYear: number;
  publishedOn: CalendarDate;
  currentMagnitude: CurrentMagnitude | null;
  nextCommuniqueOn: CalendarDate | null;
  isPossiblyOutdated: boolean;
}>;

type Dependencies = {
  getEnfenStatus: (input: { today: CalendarDate }) => Promise<EnfenStatus>;
};

export function makeGetEnfenAlertNotice({ getEnfenStatus }: Dependencies) {
  return async function getEnfenAlertNotice({
    today,
  }: {
    today: CalendarDate;
  }): Promise<EnfenAlertNotice | null> {
    const enfenStatus = await getEnfenStatus({ today }).catch(() => null);
    if (enfenStatus?.status !== "recorded") {
      return null;
    }

    const { communique, isPossiblyOutdated } = enfenStatus;
    if (communique.alertStatus === "no-activo") {
      return null;
    }

    return {
      alertStatus: communique.alertStatus,
      communiqueNumber: communique.number,
      communiqueYear: communique.year,
      publishedOn: communique.publishedOn,
      currentMagnitude: findCurrentMagnitude(communique.magnitudeOutlook, monthOf(today)),
      nextCommuniqueOn: isPossiblyOutdated ? null : communique.nextCommuniqueOn,
      isPossiblyOutdated,
    };
  };
}
