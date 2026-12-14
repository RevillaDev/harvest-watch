import { useId } from "react";

import { SourceTag } from "~/shared/ui/molecules/SourceTag";

import type {
  AffectedZones,
  SelectedRegionDistricts,
} from "../../../application/use-cases/get-affected-zones";
import { formatPeriodBetween } from "../../format-emergency-period";
import { DamageFiguresTable } from "./DamageFiguresTable";

type DistrictDamageTableProps = {
  selectedRegion: SelectedRegionDistricts;
  affectedZones: AffectedZones;
  periodLabel: string;
  downloadSlot: React.ReactNode;
};

export function DistrictDamageTable({
  selectedRegion,
  affectedZones,
  periodLabel,
  downloadSlot,
}: DistrictDamageTableProps) {
  const headingId = useId();
  const { provenance } = affectedZones;
  const title = `Distritos de ${selectedRegion.name}`;

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex max-w-3xl flex-col gap-1">
          <h2 id={headingId} className="text-base font-semibold">
            {title}
          </h2>
          <p className="text-sm text-muted-foreground">
            {describeDistrictsShown(selectedRegion, affectedZones)}
          </p>
        </div>
        {downloadSlot}
      </div>
      {selectedRegion.mostDamagedDistricts.length > 0 ? (
        <DamageFiguresTable
          labelledBy={headingId}
          ariaLabel={`Tabla de ${title.toLowerCase()}`}
          leadingColumnTitles={["Distrito", "Provincia"]}
          rows={selectedRegion.mostDamagedDistricts.map((damage) => ({
            key: damage.districtUbigeo,
            name: damage.district,
            leadingCells: [damage.province],
            figures: damage,
          }))}
        />
      ) : null}
      <SourceTag source={provenance.source} dateLabel={periodLabel} kind={provenance.kind} />
    </section>
  );
}

function describeDistrictsShown(
  { name, mostDamagedDistricts, districtCount }: SelectedRegionDistricts,
  { filters, period }: AffectedZones,
): string {
  const shownCount = mostDamagedDistricts.length;
  if (districtCount === 0) {
    const ofType = filters.hazardType ? ` de tipo ${filters.hazardType.label}` : "";
    return `INDECI no registra emergencias${ofType} en ${name} ${formatPeriodBetween(period)}.`;
  }
  if (districtCount === 1) {
    return "El único distrito con emergencias.";
  }
  if (shownCount === districtCount) {
    return `Los ${shownCount} distritos con emergencias, ordenados por hectáreas de cultivo dañadas.`;
  }
  return `Los ${shownCount} distritos con más hectáreas de cultivo dañadas, de ${districtCount} con emergencias.`;
}
