import { UnavailableDataNotice } from "~/shared/ui/molecules/UnavailableDataNotice";

import type { ScreenBlock } from "../../../application/use-cases/get-el-nino-today";
import type { RainRiskScenarios } from "../../../application/use-cases/get-rain-risk-scenarios";
import { RainRiskScenariosCard } from "./RainRiskScenariosCard";

export type RainRiskScenariosBlock = ScreenBlock<RainRiskScenarios>;

type RainRiskScenariosSectionProps = {
  rainRiskScenarios: RainRiskScenariosBlock;
};

export function RainRiskScenariosSection({ rainRiskScenarios }: RainRiskScenariosSectionProps) {
  return rainRiskScenarios.status === "available" ? (
    <RainRiskScenariosCard rainRiskScenarios={rainRiskScenarios.data} />
  ) : (
    <UnavailableDataNotice
      title="Zonas en riesgo por lluvias según CENEPRED"
      message="No pudimos obtener los escenarios de CENEPRED. Vuelve a intentarlo en unos minutos."
    />
  );
}
