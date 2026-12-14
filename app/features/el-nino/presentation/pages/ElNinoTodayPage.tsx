import { formatDecimal } from "~/shared/lib/format-decimal";
import { PageHeading } from "~/shared/ui/molecules/PageHeading";
import { UnavailableDataNotice } from "~/shared/ui/molecules/UnavailableDataNotice";

import type { ElNinoToday } from "../../application/use-cases/get-el-nino-today";
import { ElNinoKeyFigures } from "../components/organisms/ElNinoKeyFigures";
import { ElNinoPeakBars } from "../components/organisms/ElNinoPeakBars";
import { EnfenForecastTimeline } from "../components/organisms/EnfenForecastTimeline";
import { RainRiskScenariosCard } from "../components/organisms/RainRiskScenariosCard";
import { WeeklyAnomalyChart } from "../components/organisms/WeeklyAnomalyChart";

const NOAA_UNAVAILABLE_MESSAGE =
  "No pudimos obtener los datos de NOAA. Vuelve a intentarlo en unos minutos.";

const FIXED_TITLE = "El Niño hoy";

function describeSeaOffPeru(latestAnomalies: ElNinoToday["latestAnomalies"]): string {
  if (latestAnomalies.status !== "available") {
    return FIXED_TITLE;
  }
  const nino12 = latestAnomalies.data.regions.find((region) => region.region === "nino-1-2");
  if (!nino12) {
    return FIXED_TITLE;
  }
  const roundedAnomaly = formatDecimal(Math.abs(nino12.anomalyCelsius), 1);
  if (roundedAnomaly === "0,0") {
    return "El mar frente al Perú está en su temperatura normal";
  }
  const comparison = nino12.anomalyCelsius > 0 ? "más caliente" : "más frío";
  return `El mar frente al Perú está ${roundedAnomaly} °C ${comparison} de lo normal`;
}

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
      <PageHeading
        eyebrow="El Niño hoy · Pacífico y costa peruana"
        title={describeSeaOffPeru(latestAnomalies)}
      >
        <p>
          Anomalía de la temperatura del mar: cuánto más cálido o frío está el océano que su
          promedio de 1991–2020 para esa semana.
        </p>
      </PageHeading>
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
