import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

import type { CoenSeasonReport } from "../../domain/entities/coen-season-report";
import type { CoenSeasonReportRepository } from "../../domain/ports/coen-season-report-repository";
import { dayNumber } from "../day-number";

export type ShownSeasonReport = Omit<CoenSeasonReport, "transcribedOn">;

export type CurrentSeasonEmergenciesBlock =
  | Readonly<{
      status: "available";
      data: Readonly<{ report: ShownSeasonReport; provenance: DataProvenance }>;
    }>
  | Readonly<{ status: "not-recorded" }>
  | Readonly<{ status: "unavailable" }>;

export function makeGetCurrentSeasonEmergencies({
  coenSeasonReportRepository,
}: {
  coenSeasonReportRepository: CoenSeasonReportRepository;
}) {
  return async function getCurrentSeasonEmergencies(): Promise<CurrentSeasonEmergenciesBlock> {
    let reports: readonly CoenSeasonReport[];
    try {
      reports = await coenSeasonReportRepository.fetchSeasonReports();
    } catch {
      return { status: "unavailable" };
    }
    const latest = [...reports].sort(
      (first, second) => dayNumber(second.publishedOn) - dayNumber(first.publishedOn),
    )[0];
    if (!latest) {
      return { status: "not-recorded" };
    }
    const { transcribedOn, ...report } = latest;

    return {
      status: "available",
      data: {
        report,
        provenance: {
          source: `COEN, ${latest.reportName}`,
          observedAt: latest.publishedOn,
          retrievedAt: transcribedOn,
          kind: "official",
        },
      },
    };
  };
}
