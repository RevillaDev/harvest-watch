import { useId } from "react";

import { formatShortDate } from "~/shared/lib/format-date";
import { SourceTag } from "~/shared/ui/molecules/SourceTag";

import type { EnfenStatus } from "../../../application/use-cases/get-enfen-status";
import { COASTAL_EVENT_MAGNITUDE_PRESENTATION } from "../coastal-event-magnitude-presentation";
import { SHORT_MONTH_NAMES } from "../short-month-names";

type RecordedEnfenStatus = Extract<EnfenStatus, { status: "recorded" }>;
type MagnitudeOutlookPeriod = RecordedEnfenStatus["communique"]["magnitudeOutlook"][number];

type EnfenForecastTimelineProps = {
  enfenStatus: RecordedEnfenStatus;
};

export function EnfenForecastTimeline({ enfenStatus }: EnfenForecastTimelineProps) {
  const headingId = useId();
  const { communique, provenance } = enfenStatus;

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs"
    >
      <div className="flex flex-col gap-1">
        <h2 id={headingId} className="text-base font-semibold">
          Pronóstico oficial del ENFEN
        </h2>
        <p className="text-sm text-muted-foreground">Magnitud esperada en cada período.</p>
      </div>
      <ol className="flex flex-col">
        {communique.magnitudeOutlook.map((period, index) => {
          const { label, chipClassName, dotClassName } =
            COASTAL_EVENT_MAGNITUDE_PRESENTATION[period.magnitude];
          const isLast = index === communique.magnitudeOutlook.length - 1;
          return (
            <li
              key={`${period.from.year}-${period.from.month}`}
              className={`relative flex gap-3 ${isLast ? "" : "pb-4"}`}
            >
              {isLast ? null : (
                <span
                  aria-hidden="true"
                  className="absolute top-4 bottom-0 left-1.5 w-px bg-border"
                />
              )}
              <span
                aria-hidden="true"
                className={`relative mt-1 size-3.5 shrink-0 rounded-full ring-4 ring-card ${dotClassName}`}
              />
              <div className="flex flex-wrap items-center gap-2">
                <strong className="text-sm font-medium">{formatMonthRange(period)}</strong>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${chipClassName}`}>
                  {label}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
      <a
        href={communique.documentUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="w-fit rounded-sm text-sm font-medium underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        Ver el comunicado oficial (PDF)
      </a>
      <div className="mt-auto flex flex-col gap-0.5">
        <SourceTag
          source={provenance.source}
          dateLabel={formatShortDate(provenance.observedAt)}
          kind={provenance.kind}
        />
        <p className="text-xs text-muted-foreground">
          Transcrito del documento oficial el {formatShortDate(provenance.retrievedAt)}.
        </p>
      </div>
    </section>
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
