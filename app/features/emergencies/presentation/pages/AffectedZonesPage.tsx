import { Info } from "lucide-react";

import { formatShortDate } from "~/shared/lib/format-date";
import { CsvDownloadLink } from "~/shared/ui/molecules/CsvDownloadLink";
import { UnavailableDataNotice } from "~/shared/ui/molecules/UnavailableDataNotice";

import type {
  AffectedZones,
  AffectedZonesBlock,
} from "../../application/use-cases/get-affected-zones";
import { searchFor } from "../affected-zones-search";
import { EmergencyFilterForm } from "../components/molecules/EmergencyFilterForm";
import { DepartmentDamageTable } from "../components/organisms/DepartmentDamageTable";
import { DistrictDamageTable } from "../components/organisms/DistrictDamageTable";
import { EmergenciesOverTime } from "../components/organisms/EmergenciesOverTime";
import { EmergencyKeyFigures } from "../components/organisms/EmergencyKeyFigures";
import { formatPeriodRange } from "../format-emergency-period";

const CSV_PATH = "/zonas-afectadas.csv";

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
      {affectedZones.status === "available" ? (
        <AvailableAffectedZones affectedZones={affectedZones.data} />
      ) : (
        <UnavailableDataNotice
          title="Emergencias registradas por INDECI"
          message="No pudimos obtener los datos abiertos de INDECI. Vuelve a intentarlo en unos minutos."
        />
      )}
    </div>
  );
}

function AvailableAffectedZones({ affectedZones }: { affectedZones: AffectedZones }) {
  const { period, filters, selectedRegion } = affectedZones;
  const periodLabel = formatPeriodRange(period);
  const csvDownloadLink = (
    <CsvDownloadLink
      href={`${CSV_PATH}${searchFor({
        hazardCode: filters.hazardType?.code ?? null,
        regionCode: filters.region?.code ?? null,
      })}`}
    />
  );

  return (
    <>
      <div className="flex flex-col gap-2">
        <EmergencyFilterForm
          hazardTypes={affectedZones.hazardTypes}
          regions={affectedZones.regions}
          filters={filters}
        />
        {filters.hazardType ? (
          <p className="text-sm">{describeHazardFilter(filters.hazardType)}</p>
        ) : null}
      </div>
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
      <DepartmentDamageTable
        affectedZones={affectedZones}
        periodLabel={periodLabel}
        downloadSlot={selectedRegion ? null : csvDownloadLink}
      />
      {selectedRegion ? (
        <DistrictDamageTable
          selectedRegion={selectedRegion}
          affectedZones={affectedZones}
          periodLabel={periodLabel}
          downloadSlot={csvDownloadLink}
        />
      ) : null}
    </>
  );
}

function describeHazardFilter(
  hazardType: NonNullable<AffectedZones["filters"]["hazardType"]>,
): string {
  const onlyType = `Solo emergencias de tipo ${hazardType.label}.`;
  if (hazardType.coveredHazards.length <= 1) {
    return onlyType;
  }
  const coveredHazards = new Intl.ListFormat("es", { type: "conjunction" }).format(
    hazardType.coveredHazards,
  );
  return `${onlyType} Incluye estos tipos de INDECI: ${coveredHazards}.`;
}
