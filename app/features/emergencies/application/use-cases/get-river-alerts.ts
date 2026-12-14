import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

import { RIVER_ALERT_LEVELS, type RiverAlert } from "../../domain/entities/river-alert";
import type { RiverAlertRepository } from "../../domain/ports/river-alert-repository";
import { dayNumber } from "../day-number";

export type ShownRiverAlert = Omit<RiverAlert, "observedOn" | "documentUrl" | "transcribedOn">;

export type RiverAlertsBlock =
  | Readonly<{
      status: "available";
      data: Readonly<{
        alerts: readonly ShownRiverAlert[];
        documentUrl: string;
        provenance: DataProvenance;
      }>;
    }>
  | Readonly<{ status: "not-recorded" }>
  | Readonly<{ status: "unavailable" }>;

const SOURCE = "SENAMHI, Phisis";

export function makeGetRiverAlerts({
  riverAlertRepository,
}: {
  riverAlertRepository: RiverAlertRepository;
}) {
  return async function getRiverAlerts(): Promise<RiverAlertsBlock> {
    let recorded: readonly RiverAlert[];
    try {
      recorded = await riverAlertRepository.fetchRiverAlerts();
    } catch {
      return { status: "unavailable" };
    }
    const latestDayNumber = Math.max(...recorded.map((alert) => dayNumber(alert.observedOn)));
    const latestAlerts = recorded
      .filter((alert) => dayNumber(alert.observedOn) === latestDayNumber)
      .sort(
        (first, second) =>
          RIVER_ALERT_LEVELS.indexOf(first.alertLevel) -
          RIVER_ALERT_LEVELS.indexOf(second.alertLevel),
      );
    const [reference] = latestAlerts;
    if (!reference) {
      return { status: "not-recorded" };
    }

    return {
      status: "available",
      data: {
        alerts: latestAlerts.map((alert) => ({
          riverName: alert.riverName,
          stationName: alert.stationName,
          departmentCode: alert.departmentCode,
          alertLevel: alert.alertLevel,
          levelMeters: alert.levelMeters,
          flowCubicMetersPerSecond: alert.flowCubicMetersPerSecond,
        })),
        documentUrl: reference.documentUrl,
        provenance: {
          source: SOURCE,
          observedAt: reference.observedOn,
          retrievedAt: reference.transcribedOn,
          kind: "official",
        },
      },
    };
  };
}
