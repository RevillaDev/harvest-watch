import { ExternalLink } from "lucide-react";
import { useId } from "react";

import { formatShortDate } from "~/shared/lib/format-date";
import { formatGroupedDecimal } from "~/shared/lib/format-decimal";
import { PendingSourceNotice } from "~/shared/ui/molecules/PendingSourceNotice";
import { SourceTag } from "~/shared/ui/molecules/SourceTag";
import { UnavailableDataNotice } from "~/shared/ui/molecules/UnavailableDataNotice";

import type { CurrentSeasonEmergenciesBlock } from "../../../application/use-cases/get-current-season-emergencies";

const TITLE = "Temporada de lluvias actual";

type CurrentSeasonEmergenciesProps = {
  currentSeason: CurrentSeasonEmergenciesBlock;
};

export function CurrentSeasonEmergencies({ currentSeason }: CurrentSeasonEmergenciesProps) {
  const headingId = useId();
  if (currentSeason.status === "not-recorded") {
    return (
      <PendingSourceNotice
        title={TITLE}
        message="Las emergencias de la temporada actual se agregarán con los reportes del COEN. Los datos abiertos de INDECI llegan hasta el 30 de junio de 2026."
      />
    );
  }
  if (currentSeason.status === "unavailable") {
    return (
      <UnavailableDataNotice
        title={TITLE}
        message="No pudimos leer el registro de reportes del COEN."
      />
    );
  }
  const { report, provenance } = currentSeason.data;
  const figures = [
    `${formatGroupedDecimal(report.emergencies, 0)} emergencias`,
    `${formatGroupedDecimal(report.affectedPeople, 0)} personas afectadas`,
    `${formatGroupedDecimal(report.homelessPeople, 0)} damnificadas`,
    `${formatGroupedDecimal(report.deaths, 0)} fallecidos`,
    `${formatGroupedDecimal(report.cropHectaresAffected, 0)} ha de cultivo afectadas, ${formatGroupedDecimal(report.cropHectaresLost, 0)} perdidas`,
  ];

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
            Desde el {formatShortDate(report.seasonStartedOn)}, según el último reporte del COEN.
          </p>
        </div>
        <a
          href={report.documentUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-sm font-medium underline underline-offset-4 hover:text-primary"
        >
          Ver reporte
          <ExternalLink aria-hidden="true" className="size-4" />
        </a>
      </div>
      <ul className="flex flex-col gap-1 text-sm">
        {figures.map((figure) => (
          <li key={figure}>{figure}</li>
        ))}
      </ul>
      <SourceTag
        source={provenance.source}
        dateLabel={formatShortDate(provenance.observedAt)}
        kind={provenance.kind}
      />
    </section>
  );
}
