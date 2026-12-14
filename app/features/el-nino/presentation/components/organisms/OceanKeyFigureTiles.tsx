import { formatShortDate } from "~/shared/lib/format-date";
import { formatSignedDecimal } from "~/shared/lib/format-decimal";
import { SourceTag } from "~/shared/ui/molecules/SourceTag";
import { UnavailableDataNotice } from "~/shared/ui/molecules/UnavailableDataNotice";

import type { LatestOceanicNinoIndex } from "../../../application/use-cases/get-latest-oceanic-nino-index";
import type { OceanKeyFigures } from "../../../application/use-cases/get-ocean-key-figures";
import { KeyFigureTile, KeyFigureValue } from "~/shared/ui/molecules/KeyFigureTile";
import { NINO_REGION_LABELS } from "../nino-region-labels";
import { firstMonthOf, formatMonthRange, formatYearSpan, lastMonthOf } from "../oni-season-months";
import { OceanAnomalyTile } from "./OceanAnomalyTile";

const ONI_TITLE = "Índice ONI (Pacífico central)";
const NOAA_UNAVAILABLE_MESSAGE =
  "No pudimos obtener los datos de NOAA. Vuelve a intentarlo en unos minutos.";

type PastEvent = LatestOceanicNinoIndex["strongestPastEvents"][number];

const ONI_STRENGTH_PRESENTATION: Record<
  LatestOceanicNinoIndex["strength"],
  Readonly<{ label: string; rule: string; chipClassName: string }>
> = {
  "la-nina": {
    label: "La Niña",
    rule: "La Niña desde −0,5 °C",
    chipClassName: "border border-border text-foreground",
  },
  neutral: {
    label: "Neutral",
    rule: "neutral entre −0,5 y +0,5 °C",
    chipClassName: "border border-border text-foreground",
  },
  "weak-el-nino": {
    label: "Débil",
    rule: "débil desde +0,5 °C",
    chipClassName: "bg-status-warning-surface text-status-warning-text",
  },
  "moderate-el-nino": {
    label: "Moderado",
    rule: "moderado desde +1,0 °C",
    chipClassName: "bg-status-warning-surface text-status-warning-text",
  },
  "strong-el-nino": {
    label: "Fuerte",
    rule: "fuerte desde +1,5 °C",
    chipClassName: "bg-status-serious-surface text-status-serious-text",
  },
  "very-strong-el-nino": {
    label: "Muy fuerte",
    rule: "muy fuerte desde +2,0 °C",
    chipClassName: "bg-status-critical-surface text-status-critical-text",
  },
};

type OceanKeyFigureTilesProps = {
  oceanKeyFigures: OceanKeyFigures;
};

export function OceanKeyFigureTiles({ oceanKeyFigures }: OceanKeyFigureTilesProps) {
  const { latestAnomalies, oceanicNinoIndex } = oceanKeyFigures;
  const coastalAnomaly =
    latestAnomalies.status === "available"
      ? latestAnomalies.data.regions.find(({ region }) => region === "nino-1-2")
      : undefined;

  return (
    <>
      {coastalAnomaly && latestAnomalies.status === "available" ? (
        <OceanAnomalyTile anomaly={coastalAnomaly} provenance={latestAnomalies.data.provenance} />
      ) : (
        <UnavailableDataNotice
          title={NINO_REGION_LABELS["nino-1-2"].name}
          message={NOAA_UNAVAILABLE_MESSAGE}
        />
      )}
      {oceanicNinoIndex.status === "available" ? (
        <OceanicNinoIndexTile latestOni={oceanicNinoIndex.data} />
      ) : (
        <UnavailableDataNotice title={ONI_TITLE} message={NOAA_UNAVAILABLE_MESSAGE} />
      )}
    </>
  );
}

function OceanicNinoIndexTile({ latestOni }: { latestOni: LatestOceanicNinoIndex }) {
  const { latestSeason, strongestPastEvents, provenance, strength } = latestOni;
  const strengthPresentation = ONI_STRENGTH_PRESENTATION[strength];

  return (
    <KeyFigureTile title={ONI_TITLE}>
      <KeyFigureValue>{formatSignedDecimal(latestSeason.anomalyCelsius, 2)} °C</KeyFigureValue>
      <p
        className={`w-fit rounded-full px-2.5 py-0.5 text-xs font-medium ${strengthPresentation.chipClassName}`}
      >
        {strengthPresentation.label}
      </p>
      <p className="text-sm text-muted-foreground">
        Trimestre {formatMonthRange(firstMonthOf(latestSeason), lastMonthOf(latestSeason))}.
      </p>
      {strongestPastEvents.length > 0 ? (
        <p className="text-sm">{comparePeaks(latestSeason.anomalyCelsius, strongestPastEvents)}</p>
      ) : null}
      <div className="mt-auto flex flex-col gap-1">
        <SourceTag
          source={provenance.source}
          dateLabel={formatShortDate(provenance.observedAt)}
          kind={provenance.kind}
        />
        <p className="text-xs text-muted-foreground">
          Categorías usuales de NOAA: {strengthPresentation.rule}.
        </p>
      </div>
    </KeyFigureTile>
  );
}

function comparePeaks(anomalyCelsius: number, pastEvents: readonly PastEvent[]): string {
  const exceeded = pastEvents.filter((event) => anomalyCelsius > event.peakSeason.anomalyCelsius);
  const notReached = pastEvents.filter((event) => !exceeded.includes(event));
  const isSingle = (events: readonly PastEvent[]) => events.length === 1;

  if (notReached.length === 0) {
    return `Supera ${isSingle(exceeded) ? "el pico" : "los picos"} de ${listPeaks(exceeded)}.`;
  }
  if (exceeded.length === 0) {
    return `Está por debajo ${isSingle(notReached) ? "del pico" : "de los picos"} de ${listPeaks(notReached)}.`;
  }
  return `Supera ${isSingle(exceeded) ? "el pico" : "los picos"} de ${listPeaks(exceeded)} y está por debajo ${isSingle(notReached) ? "del" : "de los"} de ${listPeaks(notReached)}.`;
}

function listPeaks(events: readonly PastEvent[]): string {
  return new Intl.ListFormat("es", { type: "conjunction" }).format(
    events.map(
      (event) =>
        `${formatYearSpan(firstMonthOf(event.firstSeason), lastMonthOf(event.lastSeason))} (${formatSignedDecimal(event.peakSeason.anomalyCelsius, 2)})`,
    ),
  );
}
