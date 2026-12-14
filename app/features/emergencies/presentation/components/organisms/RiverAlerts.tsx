import { ExternalLink, TriangleAlert, Waves } from "lucide-react";
import { useId } from "react";

import { formatShortDate } from "~/shared/lib/format-date";
import { formatDecimal, formatGroupedDecimal } from "~/shared/lib/format-decimal";
import { cn } from "~/shared/lib/utils";
import { PendingSourceNotice } from "~/shared/ui/molecules/PendingSourceNotice";
import { SourceTag } from "~/shared/ui/molecules/SourceTag";
import { UnavailableDataNotice } from "~/shared/ui/molecules/UnavailableDataNotice";

import type {
  RiverAlertsBlock,
  ShownRiverAlert,
} from "../../../application/use-cases/get-river-alerts";

const TITLE = "Ríos en alerta";

const ALERT_LEVEL_PRESENTATION: Record<
  ShownRiverAlert["alertLevel"],
  Readonly<{ label: string; className: string }>
> = {
  red: { label: "Alerta roja", className: "bg-status-critical-surface text-status-critical-text" },
  orange: {
    label: "Alerta naranja",
    className: "bg-status-serious-surface text-status-serious-text",
  },
  yellow: {
    label: "Alerta amarilla",
    className: "bg-status-warning-surface text-status-warning-text",
  },
};

type RiverAlertsProps = {
  riverAlerts: RiverAlertsBlock;
};

export function RiverAlerts({ riverAlerts }: RiverAlertsProps) {
  const headingId = useId();
  if (riverAlerts.status === "not-recorded") {
    return (
      <PendingSourceNotice
        title={TITLE}
        message="Nivel y caudal de los ríos con umbrales amarillo, naranja y rojo. Se integrará desde la plataforma Phisis de SENAMHI."
      />
    );
  }
  if (riverAlerts.status === "unavailable") {
    return (
      <UnavailableDataNotice
        title={TITLE}
        message="No pudimos leer el registro de alertas de ríos."
      />
    );
  }
  const { alerts, documentUrl, provenance } = riverAlerts.data;

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 id={headingId} className="text-base font-semibold">
            {TITLE}
          </h2>
          <p className="text-sm text-muted-foreground">
            Estaciones que superan los umbrales de SENAMHI.
          </p>
        </div>
        <a
          href={documentUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-sm font-medium underline underline-offset-4 hover:text-primary"
        >
          Ver Phisis
          <ExternalLink aria-hidden="true" className="size-4" />
        </a>
      </div>
      <ul className="grid gap-2 sm:grid-cols-2">
        {alerts.map((alert) => {
          const presentation = ALERT_LEVEL_PRESENTATION[alert.alertLevel];
          return (
            <li
              key={`${alert.riverName}-${alert.stationName}`}
              className="flex flex-col gap-1 rounded-lg border border-border p-3 text-sm"
            >
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Waves aria-hidden="true" className="size-4" />
                Río {alert.riverName}
              </span>
              <span className="text-muted-foreground">Estación {alert.stationName}</span>
              <span
                className={cn(
                  "inline-flex w-fit items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
                  presentation.className,
                )}
              >
                <TriangleAlert aria-hidden="true" className="size-3.5" />
                {presentation.label}
              </span>
              {alert.levelMeters === null ? null : (
                <span className="tabular-nums">Nivel {formatDecimal(alert.levelMeters, 2)} m</span>
              )}
              {alert.flowCubicMetersPerSecond === null ? null : (
                <span className="tabular-nums">
                  Caudal {formatGroupedDecimal(alert.flowCubicMetersPerSecond, 0)} m³/s
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <SourceTag
        source={provenance.source}
        dateLabel={formatShortDate(provenance.observedAt)}
        kind={provenance.kind}
      />
    </section>
  );
}
