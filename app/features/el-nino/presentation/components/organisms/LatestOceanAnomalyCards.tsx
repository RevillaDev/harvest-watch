import { TriangleAlert } from "lucide-react";
import { useId } from "react";

import { formatShortDate } from "~/shared/lib/format-date";
import { formatSignedDecimal } from "~/shared/lib/format-decimal";
import { SourceTag } from "~/shared/ui/molecules/SourceTag";

import type { LatestOceanAnomalies } from "../../../application/use-cases/get-latest-ocean-anomalies";

type LatestWeeklyAnomaly = LatestOceanAnomalies["regions"][number];

const NINO_REGION_LABELS: Record<LatestWeeklyAnomaly["region"], { name: string; area: string }> = {
  "nino-1-2": { name: "Niño 1+2", area: "Frente a la costa norte del Perú y Ecuador" },
  "nino-3-4": { name: "Niño 3.4", area: "Pacífico ecuatorial central" },
};

type LatestOceanAnomalyCardsProps = {
  latestAnomalies: LatestOceanAnomalies;
};

export function LatestOceanAnomalyCards({ latestAnomalies }: LatestOceanAnomalyCardsProps) {
  const { regions, provenance, isStale } = latestAnomalies;
  const latestWeekLabel = formatShortDate(provenance.observedAt);

  return (
    <section className="flex flex-col gap-3">
      {isStale ? (
        <p
          role="status"
          className="flex items-center gap-2 rounded-lg border border-border bg-muted px-3 py-2 text-sm text-foreground"
        >
          <TriangleAlert aria-hidden="true" className="size-4 shrink-0" />
          NOAA no ha publicado datos nuevos desde la semana del {latestWeekLabel}.
        </p>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        {regions.map((anomaly) => (
          <OceanAnomalyCard key={anomaly.region} anomaly={anomaly} />
        ))}
      </div>
      <SourceTag source={provenance.source} dateLabel={latestWeekLabel} kind={provenance.kind} />
    </section>
  );
}

function OceanAnomalyCard({ anomaly }: { anomaly: LatestWeeklyAnomaly }) {
  const headingId = useId();
  const { name, area } = NINO_REGION_LABELS[anomaly.region];

  return (
    <article
      aria-labelledby={headingId}
      className="flex flex-col gap-2 rounded-xl border border-border bg-card p-5 text-card-foreground"
    >
      <div>
        <h2 id={headingId} className="text-base font-semibold">
          {name}
        </h2>
        <p className="text-sm text-muted-foreground">{area}</p>
      </div>
      <p className="text-4xl font-semibold tracking-tight tabular-nums">
        {formatSignedDecimal(anomaly.anomalyCelsius, 1)} °C
      </p>
      <p className="text-sm">{describeWeeklyChange(anomaly.changeFromPreviousWeekCelsius)}</p>
      <p className="text-sm text-muted-foreground">
        Semana centrada en el {formatShortDate(anomaly.weekCenter)}
      </p>
    </article>
  );
}

function describeWeeklyChange(changeCelsius: number | null): string {
  if (changeCelsius === null) {
    return "Sin dato de la semana anterior";
  }
  return `${formatSignedDecimal(changeCelsius, 1)} °C frente a la semana anterior`;
}
