import { describe, expect, it } from "vitest";

import type { RainRiskScenario } from "../../domain/entities/rain-risk-scenario";
import { makeGetRainRiskScenarioNews } from "./get-rain-risk-scenario-news";

const TODAY = { year: 2026, month: 12, day: 15 };
const PROVENANCE = {
  source: "CENEPRED, SIGRID",
  observedAt: TODAY,
  retrievedAt: TODAY,
  kind: "official" as const,
};

function scenario(
  id: string,
  scope: string,
  validFrom: number,
  validUntil: number,
  documentNumber: string,
): RainRiskScenario {
  return {
    id,
    scope,
    validFrom: { year: 2026, month: 12, day: validFrom },
    validUntil: { year: 2026, month: 12, day: validUntil },
    documentUrl: `https://sigrid.cenepred.gob.pe/sigridv3/documento/${documentNumber}/descargar`,
  };
}

describe("getRainRiskScenarioNews", () => {
  it("turns every scenario into a dated item, tagged against today, with its document", async () => {
    const getRainRiskScenarioNews = makeGetRainRiskScenarioNews({
      rainRiskScenarioRepository: {
        fetchScenarios: async () => ({
          scenarios: [
            scenario("1160", "COSTA Y SIERRA NORTE Y CENTRO", 15, 17, "23796"),
            scenario("1150", "COSTA NORTE Y SIERRA", 9, 11, "23765"),
            scenario("1170", "COSTA CENTRO Y SUR", 18, 20, "23810"),
          ],
          provenance: PROVENANCE,
        }),
      },
    });

    const block = await getRainRiskScenarioNews({ today: TODAY });

    expect(block).toEqual({
      status: "available",
      sourceName: "CENEPRED",
      items: [
        {
          type: "rain-risk-scenario",
          id: "cenepred-1160",
          date: { year: 2026, month: 12, day: 15 },
          status: "valid",
          scope: "COSTA Y SIERRA NORTE Y CENTRO",
          validFrom: { year: 2026, month: 12, day: 15 },
          validUntil: { year: 2026, month: 12, day: 17 },
          documentNumber: "23796",
          url: "https://sigrid.cenepred.gob.pe/sigridv3/documento/23796/descargar",
          provenance: PROVENANCE,
        },
        expect.objectContaining({ id: "cenepred-1150", status: "expired" }),
        expect.objectContaining({ id: "cenepred-1170", status: "upcoming" }),
      ],
    });
  });

  it("says CENEPRED could not be read when SIGRID fails", async () => {
    const getRainRiskScenarioNews = makeGetRainRiskScenarioNews({
      rainRiskScenarioRepository: {
        fetchScenarios: async () => {
          throw new Error("SIGRID down");
        },
      },
    });

    expect(await getRainRiskScenarioNews({ today: TODAY })).toEqual({
      status: "unavailable",
      sourceName: "CENEPRED",
    });
  });
});
