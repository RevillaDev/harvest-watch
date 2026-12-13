import type { LatestOceanAnomalies } from "../../application/use-cases/get-latest-ocean-anomalies";
import { LatestOceanAnomalyCards } from "../components/organisms/LatestOceanAnomalyCards";

type ElNinoTodayPageProps = {
  latestAnomalies: LatestOceanAnomalies;
};

export function ElNinoTodayPage({ latestAnomalies }: ElNinoTodayPageProps) {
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
    </>
  );
}
