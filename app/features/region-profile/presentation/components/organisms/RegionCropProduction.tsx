import { useId } from "react";

import { formatShortDate } from "~/shared/lib/format-date";
import { formatDecimal } from "~/shared/lib/format-decimal";
import { cn } from "~/shared/lib/utils";
import { PendingSourceNotice } from "~/shared/ui/molecules/PendingSourceNotice";
import { SourceTag } from "~/shared/ui/molecules/SourceTag";
import { UnavailableDataNotice } from "~/shared/ui/molecules/UnavailableDataNotice";

import type { RegionCropProductionBlock } from "../../../application/use-cases/get-region-crop-production";

const SHORT_MONTHS = [
  "Ene",
  "Feb",
  "Mar",
  "Abr",
  "May",
  "Jun",
  "Jul",
  "Ago",
  "Set",
  "Oct",
  "Nov",
  "Dic",
];
const COLUMNS = [
  { label: "Cultivo", isNumeric: false },
  { label: "Tipo", isNumeric: false },
  { label: "Peso nacional", isNumeric: true },
  { label: "Cosecha", isNumeric: false },
  { label: "Campaña", isNumeric: false },
] as const;

type RegionCropProductionProps = {
  regionName: string;
  cropProduction: RegionCropProductionBlock;
};

export function RegionCropProduction({ regionName, cropProduction }: RegionCropProductionProps) {
  const headingId = useId();
  const title = `Qué produce ${regionName}`;
  if (cropProduction.status === "not-recorded") {
    return (
      <PendingSourceNotice
        title={title}
        message="El peso en la producción nacional y el calendario de cosecha se cargarán desde los tableros de MIDAGRI-SIEA."
      />
    );
  }
  if (cropProduction.status === "unavailable") {
    return (
      <UnavailableDataNotice
        title={title}
        message="No pudimos leer el registro de producción de MIDAGRI-SIEA."
      />
    );
  }
  const { crops, provenance } = cropProduction.data;

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs"
    >
      <div className="flex flex-col gap-1">
        <h2 id={headingId} className="text-base font-semibold">
          {title}
        </h2>
        <p className="text-sm text-muted-foreground">
          Peso nacional: parte de la producción del país que sale de la región en la campaña.
        </p>
      </div>
      <div
        role="group"
        aria-label={`Tabla de cultivos de ${regionName}`}
        tabIndex={0}
        className="overflow-x-auto rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <table className="w-full min-w-xl border-collapse text-sm">
          <thead>
            <tr className="border-b border-border text-muted-foreground">
              {COLUMNS.map((column) => (
                <th
                  key={column.label}
                  scope="col"
                  className={cn(
                    "px-3 py-2 font-medium",
                    column.isNumeric ? "text-right" : "text-left",
                  )}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {crops.map((crop) => (
              <tr key={crop.cropName} className="border-b border-border last:border-b-0">
                <td className="px-3 py-2 font-medium">{crop.cropName}</td>
                <td className="px-3 py-2">{crop.cropType}</td>
                <td className="px-3 py-2 text-right tabular-nums">
                  {formatDecimal(crop.nationalSharePercentage, 0)} %
                </td>
                <td className="px-3 py-2">
                  {crop.harvestMonths.map((month) => SHORT_MONTHS[month - 1]).join(", ")}
                </td>
                <td className="px-3 py-2">{crop.campaign}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <SourceTag
        source={provenance.source}
        dateLabel={formatShortDate(provenance.observedAt)}
        kind={provenance.kind}
      />
    </section>
  );
}
