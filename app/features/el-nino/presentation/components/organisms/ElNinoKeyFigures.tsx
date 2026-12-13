import { TriangleAlert } from "lucide-react";
import { useId } from "react";

import { formatMonthName, formatShortDate } from "~/shared/lib/format-date";
import { formatSignedDecimal } from "~/shared/lib/format-decimal";
import { SourceTag } from "~/shared/ui/molecules/SourceTag";
import { UnavailableDataNotice } from "~/shared/ui/molecules/UnavailableDataNotice";

import type { ScreenBlock } from "../../../application/use-cases/get-el-nino-today";
import type { EnfenStatus } from "../../../application/use-cases/get-enfen-status";
import type { LatestOceanAnomalies } from "../../../application/use-cases/get-latest-ocean-anomalies";
import { COASTAL_EVENT_MAGNITUDE_PRESENTATION } from "../coastal-event-magnitude-presentation";
import { ALERT_STATUS_PRESENTATION } from "../enfen-alert-status-presentation";
import { NINO_REGION_LABELS } from "../nino-region-labels";
import { SHORT_MONTH_NAMES } from "../short-month-names";

type RecordedEnfenStatus = Extract<EnfenStatus, { status: "recorded" }>;
type LatestWeeklyAnomaly = LatestOceanAnomalies["regions"][number];

const ENFEN_STATUS_TITLE = "Estado oficial del ENFEN";

type ElNinoKeyFiguresProps = {
  enfenStatus: ScreenBlock<EnfenStatus>;
  latestAnomalies: ScreenBlock<LatestOceanAnomalies>;
};

export function ElNinoKeyFigures({ enfenStatus, latestAnomalies }: ElNinoKeyFiguresProps) {
  const recordedEnfenStatus =
    enfenStatus.status === "available" && enfenStatus.data.status === "recorded"
      ? enfenStatus.data
      : null;

  return (
    <section aria-label="Indicadores clave" className="flex flex-col gap-3">
      {latestAnomalies.status === "available" && latestAnomalies.data.isStale ? (
        <p
          role="status"
          className="flex items-center gap-2 rounded-lg border border-border bg-muted px-3 py-2 text-sm text-foreground"
        >
          <TriangleAlert aria-hidden="true" className="size-4 shrink-0" />
          NOAA no ha publicado datos nuevos desde la semana del{" "}
          {formatShortDate(latestAnomalies.data.provenance.observedAt)}.
        </p>
      ) : null}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(15rem,1fr))] gap-4">
        <EnfenStatusTile enfenStatus={enfenStatus} />
        {latestAnomalies.status === "available" ? (
          latestAnomalies.data.regions.map((anomaly) => (
            <OceanAnomalyTile
              key={anomaly.region}
              anomaly={anomaly}
              provenance={latestAnomalies.data.provenance}
            />
          ))
        ) : (
          <UnavailableDataNotice
            title="Anomalía de la última semana"
            message="No pudimos obtener los datos de NOAA. Vuelve a intentarlo en unos minutos."
          />
        )}
        {recordedEnfenStatus?.expectedEnd ? (
          <ExpectedDurationTile enfenStatus={recordedEnfenStatus} />
        ) : null}
      </div>
    </section>
  );
}

function KeyFigureTile({ title, children }: { title: string; children: React.ReactNode }) {
  const headingId = useId();

  return (
    <article
      aria-labelledby={headingId}
      className="flex flex-col gap-2 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs"
    >
      <h2 id={headingId} className="text-sm font-medium text-muted-foreground">
        {title}
      </h2>
      {children}
    </article>
  );
}

function KeyFigureValue({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-2 text-3xl font-semibold tracking-tight tabular-nums">
      {children}
    </p>
  );
}

function EnfenStatusTile({ enfenStatus }: { enfenStatus: ScreenBlock<EnfenStatus> }) {
  if (enfenStatus.status === "unavailable") {
    return (
      <KeyFigureTile title={ENFEN_STATUS_TITLE}>
        <p className="text-sm text-muted-foreground">
          No pudimos leer el último comunicado registrado del ENFEN.
        </p>
      </KeyFigureTile>
    );
  }
  if (enfenStatus.data.status === "not-recorded") {
    return (
      <KeyFigureTile title={ENFEN_STATUS_TITLE}>
        <p className="text-sm text-muted-foreground">
          Todavía no se ha registrado un comunicado del ENFEN.
        </p>
      </KeyFigureTile>
    );
  }
  return <RecordedEnfenStatusTile enfenStatus={enfenStatus.data} />;
}

function RecordedEnfenStatusTile({ enfenStatus }: { enfenStatus: RecordedEnfenStatus }) {
  const { communique, provenance, currentMagnitude, isPossiblyOutdated } = enfenStatus;
  const { shortLabel, eventName, Icon, iconClassName } =
    ALERT_STATUS_PRESENTATION[communique.alertStatus];

  return (
    <KeyFigureTile title={ENFEN_STATUS_TITLE}>
      <KeyFigureValue>
        <Icon aria-hidden="true" className={`size-6 shrink-0 ${iconClassName}`} />
        {shortLabel}
      </KeyFigureValue>
      <p className="text-sm">{describeEvent(eventName, currentMagnitude)}</p>
      {currentMagnitude ? (
        <p
          className={`w-fit rounded-full px-2.5 py-0.5 text-xs font-medium ${COASTAL_EVENT_MAGNITUDE_PRESENTATION[currentMagnitude.magnitude].chipClassName}`}
        >
          {COASTAL_EVENT_MAGNITUDE_PRESENTATION[currentMagnitude.magnitude].label}
        </p>
      ) : null}
      {isPossiblyOutdated ? (
        <p
          role="status"
          className="flex items-center gap-2 rounded-lg border border-border bg-muted px-3 py-2 text-sm"
        >
          <TriangleAlert aria-hidden="true" className="size-4 shrink-0" />
          {communique.nextCommuniqueOn
            ? `Puede haber un comunicado más reciente: el ENFEN lo anunció para el ${formatShortDate(communique.nextCommuniqueOn)}.`
            : "Puede haber un comunicado más reciente del ENFEN."}
        </p>
      ) : communique.nextCommuniqueOn ? (
        <p className="text-sm text-muted-foreground">
          Próximo comunicado: {formatShortDate(communique.nextCommuniqueOn)}
        </p>
      ) : null}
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

function describeEvent(
  eventName: string | null,
  currentMagnitude: RecordedEnfenStatus["currentMagnitude"],
): string {
  if (!eventName) {
    return "Sistema de alerta no activo.";
  }
  if (!currentMagnitude) {
    return `${eventName}.`;
  }
  const magnitudeLabel =
    COASTAL_EVENT_MAGNITUDE_PRESENTATION[currentMagnitude.magnitude].label.toLowerCase();
  const untilLabel = `${formatMonthName(currentMagnitude.until.month).toLowerCase()} ${currentMagnitude.until.year}`;
  return `${eventName}: magnitud ${magnitudeLabel} hasta ${untilLabel}.`;
}

function OceanAnomalyTile({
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

function ExpectedDurationTile({ enfenStatus }: { enfenStatus: RecordedEnfenStatus }) {
  const { expectedEnd, provenance } = enfenStatus;
  if (!expectedEnd) {
    return null;
  }

  return (
    <KeyFigureTile title="Duración prevista">
      <KeyFigureValue>
        {SHORT_MONTH_NAMES[expectedEnd.month - 1]} {expectedEnd.year}
      </KeyFigureValue>
      <p className="text-sm">Último mes del pronóstico de magnitud del ENFEN.</p>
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
