import { describe, expect, it } from "vitest";

import type { RainRiskScenario } from "../../domain/entities/rain-risk-scenario";
import type { RainRiskScenarioRepository } from "../../domain/ports/rain-risk-scenario-repository";
import { makeGetRainRiskScenarios } from "./get-rain-risk-scenarios";

const TODAY = { year: 2026, month: 12, day: 13 };

function scenario(
  id: string,
  scope: string,
  validFrom: RainRiskScenario["validFrom"],
  validUntil: RainRiskScenario["validUntil"],
): RainRiskScenario {
  return {
    id,
    scope,
    validFrom,
    validUntil,
    documentUrl: `https://sigrid.cenepred.gob.pe/sigridv3/documento/${id}/descargar`,
  };
}

const ENDED = scenario(
  "1157",
  "COSTA NORTE Y SIERRA",
  { year: 2026, month: 12, day: 9 },
  { year: 2026, month: 12, day: 11 },
);
const NORTH_TODAY = scenario(
  "1158",
  "COSTA NORTE Y SIERRA NORTE Y CENTRO",
  { year: 2026, month: 12, day: 12 },
  { year: 2026, month: 12, day: 14 },
);
const SOUTH_TODAY = scenario(
  "1159",
  "COSTA CENTRO Y SUR",
  { year: 2026, month: 12, day: 11 },
  { year: 2026, month: 12, day: 13 },
);
const STARTS_TOMORROW = scenario(
  "1160",
  "COSTA Y SIERRA NORTE Y CENTRO",
  { year: 2026, month: 12, day: 14 },
  { year: 2026, month: 12, day: 16 },
);

const PROVENANCE = {
  source: "CENEPRED, SIGRID",
  observedAt: { year: 2026, month: 12, day: 14 },
  retrievedAt: TODAY,
  kind: "official",
} as const;

function repositoryWith(scenarios: RainRiskScenario[]): RainRiskScenarioRepository {
  return { fetchScenarios: async () => ({ scenarios, provenance: PROVENANCE }) };
}

describe("getRainRiskScenarios", () => {
  it("splits the scenarios valid today from those published for later days, by start date", async () => {
    const getRainRiskScenarios = makeGetRainRiskScenarios({
      rainRiskScenarioRepository: repositoryWith([
        STARTS_TOMORROW,
        NORTH_TODAY,
        ENDED,
        SOUTH_TODAY,
      ]),
    });

    expect(await getRainRiskScenarios({ today: TODAY })).toEqual({
      validToday: [SOUTH_TODAY, NORTH_TODAY],
      upcoming: [STARTS_TOMORROW],
      provenance: PROVENANCE,
    });
  });

  it("counts a scenario as valid on its first and on its last day", async () => {
    const getRainRiskScenarios = makeGetRainRiskScenarios({
      rainRiskScenarioRepository: repositoryWith([NORTH_TODAY]),
    });

    expect(
      (await getRainRiskScenarios({ today: { year: 2026, month: 12, day: 12 } })).validToday,
    ).toEqual([NORTH_TODAY]);
    expect(
      (await getRainRiskScenarios({ today: { year: 2026, month: 12, day: 14 } })).validToday,
    ).toEqual([NORTH_TODAY]);
    expect(
      (await getRainRiskScenarios({ today: { year: 2026, month: 12, day: 15 } })).validToday,
    ).toEqual([]);
  });

  it("leaves both lists empty when every scenario has ended", async () => {
    const getRainRiskScenarios = makeGetRainRiskScenarios({
      rainRiskScenarioRepository: repositoryWith([ENDED]),
    });

    expect(await getRainRiskScenarios({ today: TODAY })).toEqual({
      validToday: [],
      upcoming: [],
      provenance: PROVENANCE,
    });
  });
});
