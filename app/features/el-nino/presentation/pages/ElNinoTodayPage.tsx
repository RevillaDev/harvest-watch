import { UnavailableDataNotice } from "~/shared/ui/molecules/UnavailableDataNotice";

import type { ElNinoToday } from "../../application/use-cases/get-el-nino-today";
import { ElNinoKeyFigures } from "../components/organisms/ElNinoKeyFigures";
import { ElNinoPeakBars } from "../components/organisms/ElNinoPeakBars";
import { EnfenForecastTimeline } from "../components/organisms/EnfenForecastTimeline";
import { RainRiskScenariosCard } from "../components/organisms/RainRiskScenariosCard";
import { WeeklyAnomalyChart } from "../components/organisms/WeeklyAnomalyChart";

const NOAA_UNAVAILABLE_MESSAGE =
  "No pudimos obtener los datos de NOAA. Vuelve a intentarlo en unos minutos.";

type ElNinoTodayPageProps = {
  elNinoToday: ElNinoToday;
};

export function ElNinoTodayPage({ elNinoToday }: ElNinoTodayPageProps) {
  const { year, latestAnomalies, weeklySeries, strongestEvents, enfenStatus, rainRiskScenarios } =
    elNinoToday;
  const recordedOutlook =
    enfenStatus.status === "available" &&
    enfenStatus.data.status === "recorded" &&
    enfenStatus.data.communique.magnitudeOutlook.length > 0
      ? enfenStatus.data
      : null;

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <h1 className="text-3xl font-semibold tracking-tight">El Niño hoy</h1>
        <p className="text-muted-foreground">
          Anomalía de la temperatura del mar: cuánto más cálido o frío está el océano que su
          promedio de 1991–2020 para esa semana.
        </p>
      </div>
      <ElNinoKeyFigures enfenStatus={enfenStatus} latestAnomalies={latestAnomalies} />
      {rainRiskScenarios.status === "available" ? (
        <RainRiskScenariosCard rainRiskScenarios={rainRiskScenarios.data} />
      ) : (
        <UnavailableDataNotice
          title="Zonas en riesgo por lluvias según CENEPRED"
          message="No pudimos obtener los escenarios de CENEPRED. Vuelve a intentarlo en unos minutos."
        />
      )}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-stretch">
        <div className="flex min-w-0 flex-1 flex-col">
          {weeklySeries.status === "available" ? (
            <WeeklyAnomalyChart year={year} weeklySeries={weeklySeries.data} />
          ) : (
            <UnavailableDataNotice
              title={`Anomalía semanal en ${year}`}
              message={NOAA_UNAVAILABLE_MESSAGE}
            />
          )}
        </div>
        {recordedOutlook ? (
          <div className="flex flex-col lg:w-80 lg:shrink-0">
            <EnfenForecastTimeline enfenStatus={recordedOutlook} />
          </div>
        ) : null}
      </div>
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
