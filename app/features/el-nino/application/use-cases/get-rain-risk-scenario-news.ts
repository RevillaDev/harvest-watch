import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";
import type { NewsSourceBlock } from "~/shared/domain/value-objects/news-item";

import type { RainRiskScenarioRepository } from "../../domain/ports/rain-risk-scenario-repository";

type Dependencies = {
  rainRiskScenarioRepository: RainRiskScenarioRepository;
};

export function makeGetRainRiskScenarioNews({ rainRiskScenarioRepository }: Dependencies) {
  return async function getRainRiskScenarioNews({
    today,
  }: {
    today: CalendarDate;
  }): Promise<NewsSourceBlock> {
    throw new Error(`Not implemented: ${today.day} ${typeof rainRiskScenarioRepository}`);
  };
}
