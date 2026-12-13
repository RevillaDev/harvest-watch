import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

import type { RainRiskScenario } from "../entities/rain-risk-scenario";

export type PublishedRainRiskScenarios = Readonly<{
  scenarios: readonly RainRiskScenario[];
  provenance: DataProvenance;
}>;

export interface RainRiskScenarioRepository {
  fetchScenarios(): Promise<PublishedRainRiskScenarios>;
}
