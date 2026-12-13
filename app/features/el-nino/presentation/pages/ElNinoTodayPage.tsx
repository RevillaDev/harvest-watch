import { UnavailableDataNotice } from "~/shared/ui/molecules/UnavailableDataNotice";

import type { ElNinoToday } from "../../application/use-cases/get-el-nino-today";
import { EnfenStatusCard } from "../components/organisms/EnfenStatusCard";
import { RainRiskScenariosCard } from "../components/organisms/RainRiskScenariosCard";
import { ElNinoPeakBars } from "../components/organisms/ElNinoPeakBars";
import { LatestOceanAnomalyCards } from "../components/organisms/LatestOceanAnomalyCards";
import { WeeklyAnomalyChart } from "../components/organisms/WeeklyAnomalyChart";

const NOAA_UNAVAILABLE_MESSAGE =
  "No pudimos obtener los datos de NOAA. Vuelve a intentarlo en unos minutos.";

type ElNinoTodayPageProps = {
  elNinoToday: ElNinoToday;
};

export function ElNinoTodayPage({ elNinoToday }: ElNinoTodayPageProps) {
  const { year, latestAnomalies, weeklySeries, strongestEvents, enfenStatus, rainRiskScenarios } =
    elNinoToday;

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <h1 className="text-3xl font-semibold tracking-tight">El Niño hoy</h1>
        <p className="text-muted-foreground">
          Anomalía de la temperatura del mar: cuánto más cálido o frío está el océano que su
          promedio de 1991–2020 para esa semana.
        </p>
      </div>
      {enfenStatus.status === "available" ? (
        <EnfenStatusCard enfenStatus={enfenStatus.data} />
      ) : (
        <UnavailableDataNotice
          title="Estado oficial según el ENFEN"
          message="No pudimos leer el último comunicado registrado del ENFEN."
        />
      )}
      {rainRiskScenarios.status === "available" ? (
        <RainRiskScenariosCard rainRiskScenarios={rainRiskScenarios.data} />
      ) : (
        <UnavailableDataNotice
          title="Zonas en riesgo por lluvias según CENEPRED"
          message="No pudimos obtener los escenarios de CENEPRED. Vuelve a intentarlo en unos minutos."
        />
      )}
      {latestAnomalies.status === "available" ? (
        <LatestOceanAnomalyCards latestAnomalies={latestAnomalies.data} />
      ) : (
        <UnavailableDataNotice
          title="Anomalía de la última semana"
          message={NOAA_UNAVAILABLE_MESSAGE}
        />
      )}
      {weeklySeries.status === "available" ? (
        <WeeklyAnomalyChart year={year} weeklySeries={weeklySeries.data} />
      ) : (
        <UnavailableDataNotice
          title={`Anomalía semanal en ${year}`}
          message={NOAA_UNAVAILABLE_MESSAGE}
        />
      )}
      {strongestEvents.status === "available" ? (
        <ElNinoPeakBars strongestEvents={strongestEvents.data} />
      ) : (
        <UnavailableDataNotice
          title="Picos de El Niño según el ONI"
          message={NOAA_UNAVAILABLE_MESSAGE}
        />
      )}
    </>
  );
}
