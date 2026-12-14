import type { CoenSeasonReport } from "../entities/coen-season-report";

export interface CoenSeasonReportRepository {
  fetchSeasonReports(): Promise<readonly CoenSeasonReport[]>;
}
