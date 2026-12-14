import { useId } from "react";
import { Link } from "react-router";

import { SourceTag } from "~/shared/ui/molecules/SourceTag";

import type { AffectedZones } from "../../../application/use-cases/get-affected-zones";
import { periodCodeInSearch, searchFor } from "../../affected-zones-search";
import { formatPeriodBetween } from "../../format-emergency-period";
import { DamageFiguresTable } from "./DamageFiguresTable";

type DepartmentDamageTableProps = {
  affectedZones: AffectedZones;
  periodLabel: string;
  downloadSlot: React.ReactNode;
};

export function DepartmentDamageTable({
  affectedZones,
  periodLabel,
  downloadSlot,
}: DepartmentDamageTableProps) {
  const headingId = useId();
  const { mostDamagedDepartments, provenance, filters } = affectedZones;

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex max-w-3xl flex-col gap-1">
          <h2 id={headingId} className="text-base font-semibold">
            Daños por región
          </h2>
          <p className="text-sm text-muted-foreground">
            {describeRegionsShown(affectedZones)}
            {mostDamagedDepartments.length > 0
              ? " Elige una región para ver sus distritos. Lima Metropolitana y Lima Provincias van por separado, como los publica INDECI."
              : null}
          </p>
        </div>
        {downloadSlot}
      </div>
      {mostDamagedDepartments.length > 0 ? (
        <DamageFiguresTable
          labelledBy={headingId}
          ariaLabel="Tabla de daños por región"
          leadingColumnTitles={["Región"]}
          rows={mostDamagedDepartments.map((damage) => ({
            key: damage.regionCode,
            name: (
              <Link
                to={{
                  search: searchFor({
                    periodCode: periodCodeInSearch(affectedZones),
                    hazardCode: filters.hazardType?.code ?? null,
                    regionCode: damage.regionCode,
                  }),
                }}
                aria-current={filters.region?.code === damage.regionCode ? "true" : undefined}
                className="underline underline-offset-4 hover:text-primary aria-[current]:font-semibold"
              >
                {damage.department}
              </Link>
            ),
            leadingCells: [],
            figures: damage,
          }))}
        />
      ) : null}
      <div className="flex flex-col gap-0.5">
        <SourceTag source={provenance.source} dateLabel={periodLabel} kind={provenance.kind} />
        <p className="text-xs text-muted-foreground">
          Ha dañadas = destruidas + afectadas. Vías dañadas = kilómetros de carretera destruidos +
          afectados.
        </p>
      </div>
    </section>
  );
}

function describeRegionsShown({
  mostDamagedDepartments,
  departmentCount,
  filters,
  period,
}: AffectedZones): string {
  const ofType = filters.hazardType ? ` de tipo ${filters.hazardType.label}` : "";
  const shownCount = mostDamagedDepartments.length;
  if (departmentCount === 0) {
    return `INDECI no registra emergencias${ofType} ${formatPeriodBetween(period)}.`;
  }
  if (departmentCount === 1) {
    return `La única región con emergencias${ofType}.`;
  }
  if (shownCount === departmentCount) {
    return `Las ${shownCount} regiones con emergencias${ofType}, ordenadas por hectáreas de cultivo dañadas.`;
  }
  return `Las ${shownCount} regiones con más hectáreas de cultivo dañadas, de ${departmentCount} con emergencias${ofType}.`;
}
