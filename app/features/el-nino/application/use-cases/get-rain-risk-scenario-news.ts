import { type CalendarDate, countDaysBetween } from "~/shared/domain/value-objects/calendar-date";
import type {
  NewsSourceBlock,
  RainRiskScenarioNewsItem,
  ScenarioNewsStatus,
} from "~/shared/domain/value-objects/news-item";

import type { RainRiskScenario } from "../../domain/entities/rain-risk-scenario";
import type { RainRiskScenarioRepository } from "../../domain/ports/rain-risk-scenario-repository";

const SOURCE_NAME = "CENEPRED";
const SIGRID_DOCUMENT_NUMBER = /\/documento\/(\d+)\//;

type Dependencies = {
  rainRiskScenarioRepository: RainRiskScenarioRepository;
};

export function makeGetRainRiskScenarioNews({ rainRiskScenarioRepository }: Dependencies) {
  return async function getRainRiskScenarioNews({
    today,
  }: {
    today: CalendarDate;
  }): Promise<NewsSourceBlock> {
    try {
      const { scenarios, provenance } = await rainRiskScenarioRepository.fetchScenarios();
      return {
        status: "available",
        sourceName: SOURCE_NAME,
        items: scenarios.map((scenario): RainRiskScenarioNewsItem => ({
          type: "rain-risk-scenario",
          id: `cenepred-${scenario.id}`,
          date: scenario.validFrom,
          status: statusOn(scenario, today),
          scope: scenario.scope,
          validFrom: scenario.validFrom,
          validUntil: scenario.validUntil,
          documentNumber: SIGRID_DOCUMENT_NUMBER.exec(scenario.documentUrl)?.[1] ?? null,
          url: scenario.documentUrl,
          provenance,
        })),
      };
    } catch {
      return { status: "unavailable", sourceName: SOURCE_NAME };
    }
  };
}

function statusOn(scenario: RainRiskScenario, today: CalendarDate): ScenarioNewsStatus {
  if (countDaysBetween(today, scenario.validFrom) > 0) {
    return "upcoming";
  }
  return countDaysBetween(scenario.validUntil, today) > 0 ? "expired" : "valid";
}
