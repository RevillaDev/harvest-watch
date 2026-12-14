import { useId } from "react";

import { formatGroupedDecimal } from "~/shared/lib/format-decimal";
import { SourceTag } from "~/shared/ui/molecules/SourceTag";

import type { AffectedZones } from "../../../application/use-cases/get-affected-zones";

const COLUMN_TITLES = [
  "Emergencias",
  "Por lluvias intensas",
  "Afectados",
  "Damnificados",
  "Ha destruidas",
  "Ha dañadas",
  "Vías dañadas (km)",
];

type DepartmentDamageTableProps = {
  affectedZones: AffectedZones;
  periodLabel: string;
};

export function DepartmentDamageTable({ affectedZones, periodLabel }: DepartmentDamageTableProps) {
  const headingId = useId();
  const { mostDamagedDepartments, departmentCount, provenance } = affectedZones;

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs"
    >
      <div className="flex flex-col gap-1">
        <h2 id={headingId} className="text-base font-semibold">
          Daños por región
        </h2>
        <p className="text-sm text-muted-foreground">
          Las {mostDamagedDepartments.length} regiones con más hectáreas de cultivo dañadas, de{" "}
          {departmentCount} con emergencias. Lima Metropolitana y Lima Provincias van por separado,
          como los publica INDECI.
        </p>
      </div>
      <div
        role="group"
        aria-label="Tabla de daños por región"
        tabIndex={0}
        className="overflow-x-auto rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <table aria-labelledby={headingId} className="w-full min-w-3xl border-collapse text-sm">
          <thead>
            <tr className="border-b border-border text-muted-foreground">
              <th scope="col" className="px-3 py-2 text-left font-medium">
                Región
              </th>
              {COLUMN_TITLES.map((title) => (
                <th key={title} scope="col" className="px-3 py-2 text-right font-medium">
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {mostDamagedDepartments.map((damage) => (
              <tr key={damage.department} className="border-b border-border last:border-b-0">
                <th scope="row" className="px-3 py-2 text-left font-medium">
                  {damage.department}
                </th>
                {[
                  formatGroupedDecimal(damage.emergencies, 0),
                  formatGroupedDecimal(damage.heavyRainEmergencies, 0),
                  formatGroupedDecimal(damage.affectedPeople, 0),
                  formatGroupedDecimal(damage.homelessPeople, 0),
                  formatGroupedDecimal(damage.cropHectaresDestroyed, 0),
                  formatGroupedDecimal(damage.cropHectaresDamaged, 0),
                  formatGroupedDecimal(damage.roadKilometersDamaged, 1),
                ].map((figure, index) => (
                  <td key={COLUMN_TITLES[index]} className="px-3 py-2 text-right tabular-nums">
                    {figure}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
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
