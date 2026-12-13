import { CircleCheck, Eye, type LucideIcon, TriangleAlert } from "lucide-react";
import { useId } from "react";

import { formatShortDate } from "~/shared/lib/format-date";
import { SourceTag } from "~/shared/ui/molecules/SourceTag";

import type { EnfenStatus } from "../../../application/use-cases/get-enfen-status";
import { SHORT_MONTH_NAMES } from "../short-month-names";

type RecordedEnfenStatus = Extract<EnfenStatus, { status: "recorded" }>;
type EnfenCommunique = RecordedEnfenStatus["communique"];
type MagnitudeOutlookPeriod = EnfenCommunique["magnitudeOutlook"][number];

type AlertStatusPresentation = Readonly<{
  label: string;
  Icon: LucideIcon;
  chipClassName: string;
  iconClassName: string;
}>;

const ALERT_STATUS_PRESENTATION: Record<EnfenCommunique["alertStatus"], AlertStatusPresentation> = {
  "no-activo": {
    label: "Sistema de alerta no activo",
    Icon: CircleCheck,
    chipClassName: "bg-status-good-surface text-status-good-text",
    iconClassName: "text-status-good",
  },
  "vigilancia-el-nino-costero": {
    label: "Vigilancia de El Niño Costero",
    Icon: Eye,
    chipClassName: "bg-status-warning-surface text-status-warning-text",
    iconClassName: "text-status-warning",
  },
  "alerta-el-nino-costero": {
    label: "Alerta de El Niño Costero",
    Icon: TriangleAlert,
    chipClassName: "bg-status-serious-surface text-status-serious-text",
    iconClassName: "text-status-serious",
  },
  "vigilancia-la-nina-costera": {
    label: "Vigilancia de La Niña Costera",
    Icon: Eye,
    chipClassName: "bg-status-warning-surface text-status-warning-text",
    iconClassName: "text-status-warning",
  },
  "alerta-la-nina-costera": {
    label: "Alerta de La Niña Costera",
    Icon: TriangleAlert,
    chipClassName: "bg-status-serious-surface text-status-serious-text",
    iconClassName: "text-status-serious",
  },
};

const MAGNITUDE_LABELS: Record<MagnitudeOutlookPeriod["magnitude"], string> = {
  debil: "Débil",
  moderada: "Moderada",
  fuerte: "Fuerte",
  extraordinaria: "Extraordinaria",
};

const CARD_TITLE = "Estado oficial según el ENFEN";

type EnfenStatusCardProps = {
  enfenStatus: EnfenStatus;
};

export function EnfenStatusCard({ enfenStatus }: EnfenStatusCardProps) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 text-card-foreground"
    >
      <h2 id={headingId} className="text-base font-semibold">
        {CARD_TITLE}
      </h2>
      {enfenStatus.status === "recorded" ? (
        <RecordedCommunique enfenStatus={enfenStatus} />
      ) : (
        <p className="text-sm text-muted-foreground">
          Todavía no se ha registrado un comunicado del ENFEN.
        </p>
      )}
    </section>
  );
}

function RecordedCommunique({ enfenStatus }: { enfenStatus: RecordedEnfenStatus }) {
  const outlookHeadingId = useId();
  const { communique, provenance, isPossiblyOutdated } = enfenStatus;
  const { label, Icon, chipClassName, iconClassName } =
    ALERT_STATUS_PRESENTATION[communique.alertStatus];

  return (
    <>
      <p
        className={`flex w-fit items-center gap-2 rounded-full px-3 py-1 text-sm font-medium ${chipClassName}`}
      >
        <Icon aria-hidden="true" className={`size-4 shrink-0 ${iconClassName}`} />
        {label}
      </p>
      {communique.magnitudeOutlook.length > 0 ? (
        <div className="flex flex-col gap-1.5">
          <h3 id={outlookHeadingId} className="text-sm font-medium">
            Magnitud esperada
          </h3>
          <ul aria-labelledby={outlookHeadingId} className="flex flex-col gap-1 text-sm">
            {communique.magnitudeOutlook.map((period) => (
              <li key={`${period.from.year}-${period.from.month}`}>
                {formatMonthRange(period)}: {MAGNITUDE_LABELS[period.magnitude]}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {communique.nextCommuniqueOn ? (
        <p className="text-sm">
          Próximo comunicado: {formatShortDate(communique.nextCommuniqueOn)}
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
      ) : null}
      <a
        href={communique.documentUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="w-fit rounded-sm text-sm font-medium underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        Ver el comunicado oficial (PDF)
      </a>
      <div className="flex flex-col gap-0.5">
        <SourceTag
          source={provenance.source}
          dateLabel={formatShortDate(provenance.observedAt)}
          kind={provenance.kind}
        />
        <p className="text-xs text-muted-foreground">
          Transcrito del documento oficial el {formatShortDate(provenance.retrievedAt)}.
        </p>
      </div>
    </>
  );
}

function formatMonthRange({ from, until }: MagnitudeOutlookPeriod): string {
  const untilLabel = `${SHORT_MONTH_NAMES[until.month - 1]} ${until.year}`;
  const fromLabel =
    from.year === until.year
      ? SHORT_MONTH_NAMES[from.month - 1]
      : `${SHORT_MONTH_NAMES[from.month - 1]} ${from.year}`;
  return `${fromLabel} – ${untilLabel}`;
}
