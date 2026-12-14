import { Info } from "lucide-react";

import { formatShortDate } from "~/shared/lib/format-date";
import { UnavailableDataNotice } from "~/shared/ui/molecules/UnavailableDataNotice";

import type {
  AffectedZones,
  AffectedZonesBlock,
} from "../../application/use-cases/get-affected-zones";
import { DepartmentDamageTable } from "../components/organisms/DepartmentDamageTable";
import { EmergenciesOverTime } from "../components/organisms/EmergenciesOverTime";
import { EmergencyKeyFigures } from "../components/organisms/EmergencyKeyFigures";
import { SHORT_MONTH_NAMES } from "../short-month-names";

type AffectedZonesPageProps = {
  affectedZones: AffectedZonesBlock;
};

export function AffectedZonesPage({ affectedZones }: AffectedZonesPageProps) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex max-w-3xl flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">Zonas afectadas</h1>
        <p className="text-muted-foreground">
          Emergencias que registró INDECI en cada región: cuántas hubo, qué peligros las causaron y
          cuántos cultivos se perdieron.
        </p>
      </div>
      {affectedZones.status === "available" && affectedZones.data.period ? (
        <AvailableAffectedZones
          affectedZones={affectedZones.data}
          period={affectedZones.data.period}
        />
      ) : (
        <UnavailableDataNotice
          title="Emergencias registradas por INDECI"
          message="No pudimos obtener los datos abiertos de INDECI. Vuelve a intentarlo en unos minutos."
        />
      )}
    </div>
  );
}

function AvailableAffectedZones({
  affectedZones,
  period,
}: {
  affectedZones: AffectedZones;
  period: NonNullable<AffectedZones["period"]>;
}) {
  const periodLabel = formatPeriod(period);

  return (
    <>
      <p
        role="note"
        className="flex items-start gap-2 rounded-lg border border-border bg-muted px-3 py-2 text-sm"
      >
        <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        Los datos abiertos de INDECI llegan hasta el {formatShortDate(period.until)}. Las
        emergencias de la temporada de lluvias actual todavía no están en esta fuente.
      </p>
      <EmergencyKeyFigures affectedZones={affectedZones} periodLabel={periodLabel} />
      <EmergenciesOverTime affectedZones={affectedZones} periodLabel={periodLabel} />
      <DepartmentDamageTable affectedZones={affectedZones} periodLabel={periodLabel} />
    </>
  );
}

function formatPeriod({ from, until }: NonNullable<AffectedZones["period"]>): string {
  if (from.year !== until.year) {
    return `${formatShortDate(from)} – ${formatShortDate(until)}`;
  }
  return `${from.day} ${SHORT_MONTH_NAMES[from.month - 1]} – ${formatShortDate(until)}`;
}
