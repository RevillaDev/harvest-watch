import { useId } from "react";

import { formatGroupedDecimal } from "~/shared/lib/format-decimal";
import { SourceTag } from "~/shared/ui/molecules/SourceTag";

import type { AffectedZones } from "../../../application/use-cases/get-affected-zones";

type EmergencyKeyFiguresProps = {
  affectedZones: AffectedZones;
  periodLabel: string;
};

export function EmergencyKeyFigures({ affectedZones, periodLabel }: EmergencyKeyFiguresProps) {
  const { totals, provenance, filters } = affectedZones;
  const hazardTypeLabel = filters.hazardType?.label ?? null;
  const sourceTag = (
    <SourceTag source={provenance.source} dateLabel={periodLabel} kind={provenance.kind} />
  );

  return (
    <section aria-label="Indicadores clave" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <KeyFigureTile
        title="Emergencias registradas"
        value={formatGroupedDecimal(totals.emergencies, 0)}
        description={
          hazardTypeLabel
            ? `Solo de tipo ${hazardTypeLabel}.`
            : "De todo tipo: naturales y causadas por personas."
        }
        sourceTag={sourceTag}
      />
      <KeyFigureTile
        title="Hectáreas de cultivo dañadas"
        value={`${formatGroupedDecimal(totals.cropHectaresDamaged, 0)} ha`}
        description="Destruidas o afectadas."
        sourceTag={sourceTag}
      />
      <KeyFigureTile
        title="Personas damnificadas"
        value={formatGroupedDecimal(totals.homelessPeople, 0)}
        description="Perdieron su vivienda o sus medios de vida."
        sourceTag={sourceTag}
      />
      <KeyFigureTile
        title="Fallecidos"
        value={formatGroupedDecimal(totals.deaths, 0)}
        description={
          hazardTypeLabel
            ? `Por emergencias de tipo ${hazardTypeLabel}.`
            : "Por todo tipo de emergencia."
        }
        sourceTag={sourceTag}
      />
    </section>
  );
}

function KeyFigureTile({
  title,
  value,
  description,
  sourceTag,
}: {
  title: string;
  value: string;
  description: string;
  sourceTag: React.ReactNode;
}) {
  const headingId = useId();

  return (
    <article
      aria-labelledby={headingId}
      className="flex flex-col gap-2 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs"
    >
      <h2 id={headingId} className="text-sm font-medium text-muted-foreground">
        {title}
      </h2>
      <p className="text-3xl font-semibold tracking-tight tabular-nums">{value}</p>
      <p className="text-sm">{description}</p>
      <div className="mt-auto">{sourceTag}</div>
    </article>
  );
}
