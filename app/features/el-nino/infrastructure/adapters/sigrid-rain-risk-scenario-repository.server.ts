import type { Clock } from "~/shared/domain/ports/clock";
import {
  type CalendarDate,
  countDaysBetween,
  parseCalendarDate,
} from "~/shared/domain/value-objects/calendar-date";
import { createDataProvenance } from "~/shared/domain/value-objects/data-provenance";
import { InvalidSourcePayloadError } from "~/shared/infrastructure/errors/invalid-source-payload-error";
import type { HttpClient } from "~/shared/infrastructure/http/http-client";

import type { RainRiskScenario } from "../../domain/entities/rain-risk-scenario";
import type { RainRiskScenarioRepository } from "../../domain/ports/rain-risk-scenario-repository";
import {
  type SigridRainRiskScenarioRow,
  sigridRainRiskScenarioListSchema,
  sigridRainRiskScenarioRowSchema,
} from "../schemas/sigrid-rain-risk-scenario-row.schema";

const SIGRID_ORIGIN = "https://sigrid.cenepred.gob.pe";
export const SIGRID_RAIN_RISK_SCENARIOS_URL = `${SIGRID_ORIGIN}/sigridv3/escenario-aviso/data-lluvia`;
const SIGRID_SOURCE = "CENEPRED, SIGRID";

type Dependencies = {
  httpClient: HttpClient;
  clock: Clock;
};

export function createSigridRainRiskScenarioRepository({
  httpClient,
  clock,
}: Dependencies): RainRiskScenarioRepository {
  return {
    async fetchScenarios() {
      const text = await httpClient.getText(SIGRID_RAIN_RISK_SCENARIOS_URL);
      const scenarios = parseValidRows(text).map(toRainRiskScenario);

      return {
        scenarios,
        provenance: createDataProvenance({
          source: SIGRID_SOURCE,
          observedAt: findLatestStart(scenarios),
          retrievedAt: clock.today(),
          kind: "official",
        }),
      };
    },
  };
}

function parseValidRows(text: string): SigridRainRiskScenarioRow[] {
  const list = sigridRainRiskScenarioListSchema.safeParse(parseJson(text));
  if (!list.success) {
    throw new InvalidSourcePayloadError(SIGRID_SOURCE, list.error.message);
  }

  const validRows = list.data.data.flatMap((row) => {
    const result = sigridRainRiskScenarioRowSchema.safeParse(row);
    return result.success ? [result.data] : [];
  });
  if (validRows.length === 0) {
    throw new InvalidSourcePayloadError(SIGRID_SOURCE, "no valid scenario in the list");
  }
  return validRows;
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    throw new InvalidSourcePayloadError(SIGRID_SOURCE, "the answer is not JSON");
  }
}

function toRainRiskScenario(row: SigridRainRiskScenarioRow): RainRiskScenario {
  return {
    id: row.id,
    scope: row.ambito.replace(/\s+/g, " ").toUpperCase(),
    validFrom: parseCalendarDate(row.inicio_vigencia.slice(0, 10)),
    validUntil: parseCalendarDate(row.fin_vigencia.slice(0, 10)),
    documentUrl: `${SIGRID_ORIGIN}/sigridv3/documento/${row.id_documento}/descargar`,
  };
}

function findLatestStart(scenarios: RainRiskScenario[]): CalendarDate {
  return scenarios
    .map((scenario) => scenario.validFrom)
    .reduce((latest, start) => (countDaysBetween(latest, start) > 0 ? start : latest));
}
