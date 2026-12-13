import type { StrongestElNinoEvents } from "../../application/use-cases/get-strongest-el-nino-events";
import type { LatestOceanAnomalies } from "../../application/use-cases/get-latest-ocean-anomalies";
import type { WeeklyOceanAnomalySeries } from "../../application/use-cases/get-weekly-ocean-anomaly-series";
import { ElNinoPeakBars } from "../components/organisms/ElNinoPeakBars";
import { LatestOceanAnomalyCards } from "../components/organisms/LatestOceanAnomalyCards";
import { WeeklyAnomalyChart } from "../components/organisms/WeeklyAnomalyChart";

type ElNinoTodayPageProps = {
  latestAnomalies: LatestOceanAnomalies;
  year: number;
  weeklySeries: WeeklyOceanAnomalySeries;
  strongestEvents: StrongestElNinoEvents;
};

export function ElNinoTodayPage({
  latestAnomalies,
  year,
  weeklySeries,
  strongestEvents,
}: ElNinoTodayPageProps) {
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <h1 className="text-3xl font-semibold tracking-tight">El Niño hoy</h1>
        <p className="text-muted-foreground">
          Anomalía de la temperatura del mar: cuánto más cálido o frío está el océano que su
          promedio de 1991–2020 para esa semana.
        </p>
      </div>
      <LatestOceanAnomalyCards latestAnomalies={latestAnomalies} />
      <WeeklyAnomalyChart year={year} weeklySeries={weeklySeries} />
      <ElNinoPeakBars strongestEvents={strongestEvents} />
    </>
  );
}
