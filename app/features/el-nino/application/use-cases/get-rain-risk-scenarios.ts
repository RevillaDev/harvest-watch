import { type CalendarDate, countDaysBetween } from "~/shared/domain/value-objects/calendar-date";
import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

import type { RainRiskScenario } from "../../domain/entities/rain-risk-scenario";
import type { RainRiskScenarioRepository } from "../../domain/ports/rain-risk-scenario-repository";

export type RainRiskScenarios = Readonly<{
  validToday: readonly RainRiskScenario[];
  upcoming: readonly RainRiskScenario[];
  provenance: DataProvenance;
}>;

type Dependencies = {
  rainRiskScenarioRepository: RainRiskScenarioRepository;
};

export function makeGetRainRiskScenarios({ rainRiskScenarioRepository }: Dependencies) {
  return async function getRainRiskScenarios({
    today,
  }: {
    today: CalendarDate;
  }): Promise<RainRiskScenarios> {
    const { scenarios, provenance } = await rainRiskScenarioRepository.fetchScenarios();
    const byStartDate = [...scenarios].sort(compareByStartDate);

    return {
      validToday: byStartDate.filter((scenario) => isValidOn(scenario, today)),
      upcoming: byStartDate.filter((scenario) => countDaysBetween(today, scenario.validFrom) > 0),
      provenance,
    };
  };
}

function isValidOn(scenario: RainRiskScenario, day: CalendarDate): boolean {
  return (
    countDaysBetween(scenario.validFrom, day) >= 0 &&
    countDaysBetween(day, scenario.validUntil) >= 0
  );
}

function compareByStartDate(earlier: RainRiskScenario, later: RainRiskScenario): number {
  return (
    countDaysBetween(later.validFrom, earlier.validFrom) || Number(earlier.id) - Number(later.id)
  );
}
