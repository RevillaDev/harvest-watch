import { formatShortDate } from "~/shared/lib/format-date";
import { formatSignedDecimal } from "~/shared/lib/format-decimal";
import { SourceTag } from "~/shared/ui/molecules/SourceTag";

import type { LatestOceanAnomalies } from "../../../application/use-cases/get-latest-ocean-anomalies";
import { KeyFigureTile, KeyFigureValue } from "~/shared/ui/molecules/KeyFigureTile";
import { NINO_REGION_LABELS } from "../nino-region-labels";

type LatestWeeklyAnomaly = LatestOceanAnomalies["regions"][number];

export function OceanAnomalyTile({
  anomaly,
  provenance,
}: {
  anomaly: LatestWeeklyAnomaly;
  provenance: LatestOceanAnomalies["provenance"];
}) {
  const { name, area } = NINO_REGION_LABELS[anomaly.region];

  return (
    <KeyFigureTile title={name}>
      <KeyFigureValue>{formatSignedDecimal(anomaly.anomalyCelsius, 1)} °C</KeyFigureValue>
      <p className="text-sm text-muted-foreground">{area}</p>
      <p className="text-sm">{describeWeeklyChange(anomaly.changeFromPreviousWeekCelsius)}</p>
      <p className="text-sm">{describeFourWeekChange(anomaly.changeFromFourWeeksAgo)}</p>
      <p className="text-sm text-muted-foreground">
        Semana centrada en el {formatShortDate(anomaly.weekCenter)}
      </p>
      <div className="mt-auto">
        <SourceTag
          source={provenance.source}
          dateLabel={formatShortDate(provenance.observedAt)}
          kind={provenance.kind}
        />
      </div>
    </KeyFigureTile>
  );
}

function describeWeeklyChange(changeCelsius: number | null): string {
  if (changeCelsius === null) {
    return "Sin dato de la semana anterior";
  }
  return `${formatSignedDecimal(changeCelsius, 1)} °C frente a la semana anterior`;
}

function describeFourWeekChange(change: LatestWeeklyAnomaly["changeFromFourWeeksAgo"]): string {
  if (change === null) {
    return "Sin dato de hace 4 semanas";
  }
  return `${formatSignedDecimal(change.changeCelsius, 1)} °C en 4 semanas (desde el ${formatShortDate(change.weekCenter)})`;
}
