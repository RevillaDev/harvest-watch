import { useId } from "react";

import { formatMonthName } from "~/shared/lib/format-date";
import { formatGroupedDecimal } from "~/shared/lib/format-decimal";
import { SourceTag } from "~/shared/ui/molecules/SourceTag";
import { UnavailableDataNotice } from "~/shared/ui/molecules/UnavailableDataNotice";

import type { RegionEmergenciesBlock } from "../../../application/use-cases/get-region-emergencies";
import { formatPeriodRange } from "../../format-emergency-period";

type MostAffectedDistrictsTableProps = {
  regionEmergencies: RegionEmergenciesBlock;
  areaName?: string;
};

export function MostAffectedDistrictsTable({
  regionEmergencies,
  areaName,
}: MostAffectedDistrictsTableProps) {
  const headingId = useId();
  if (regionEmergencies.status === "unavailable") {
    return (
      <UnavailableDataNotice
        title="Distritos más afectados"
        message="No pudimos obtener los datos abiertos de INDECI. Vuelve a intentarlo en unos minutos."
      />
    );
  }

  const { period, mostAffectedDistricts, provenance } = regionEmergencies.data;
  const monthRange = `${formatMonthName(period.from.month).toLocaleLowerCase("es")} a ${formatMonthName(period.until.month).toLocaleLowerCase("es")}`;

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs"
    >
      <div className="flex flex-col gap-1">
        <h2 id={headingId} className="text-base font-semibold">
          Distritos más afectados en {period.until.year}
          {areaName ? ` · ${areaName}` : null}
        </h2>
        <p className="text-sm text-muted-foreground">
          Ordenados por personas afectadas. Datos de {monthRange}.
        </p>
      </div>
      {mostAffectedDistricts.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {areaName
            ? `INDECI no registra emergencias en el ${areaName}.`
            : "INDECI no registra emergencias en esta región."}
        </p>
      ) : (
        <div
          role="group"
          aria-label="Tabla de distritos más afectados"
          tabIndex={0}
          className="relative overflow-x-auto rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <table className="w-full min-w-xl border-collapse text-sm">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                {["Distrito", "Provincia", "Ubigeo"].map((label) => (
                  <th key={label} scope="col" className="px-3 py-2 text-left font-medium">
                    {label}
                  </th>
                ))}
                {["Emergencias", "Afectados", "Ha cultivo"].map((label) => (
                  <th key={label} scope="col" className="px-3 py-2 text-right font-medium">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {mostAffectedDistricts.map((district) => (
                <tr
                  key={district.districtUbigeo}
                  className="border-b border-border last:border-b-0"
                >
                  <td className="px-3 py-2">{district.district}</td>
                  <td className="px-3 py-2">{district.province}</td>
                  <td className="px-3 py-2 tabular-nums">{district.districtUbigeo}</td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {formatGroupedDecimal(district.emergencies, 0)}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {formatGroupedDecimal(district.affectedPeople, 0)}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {formatGroupedDecimal(district.cropHectaresDamaged, 0)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <SourceTag
        source={provenance.source}
        dateLabel={formatPeriodRange(period)}
        kind={provenance.kind}
      />
    </section>
  );
}
