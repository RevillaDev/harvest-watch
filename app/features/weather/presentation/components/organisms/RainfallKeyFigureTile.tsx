import { formatShortDate } from "~/shared/lib/format-date";
import { KeyFigureTile, KeyFigureValue } from "~/shared/ui/molecules/KeyFigureTile";
import { SourceTag } from "~/shared/ui/molecules/SourceTag";
import { UnavailableDataNotice } from "~/shared/ui/molecules/UnavailableDataNotice";

import type {
  DepartmentRainfallBlock,
  DepartmentRainfallSummary,
} from "../../../application/use-cases/get-department-rainfall";
import { RainfallAverageSourceTag } from "../molecules/RainfallAverageSourceTag";
import { formatDateRange, formatMultipleOfNormal, formatRainfall } from "../rainfall-format";

const UNAVAILABLE_TITLE = "Lluvia · últimos 30 días";

type RainfallKeyFigureTileProps = {
  rainfall: DepartmentRainfallBlock;
};

export function RainfallKeyFigureTile({ rainfall }: RainfallKeyFigureTileProps) {
  if (rainfall.status === "unavailable") {
    return (
      <UnavailableDataNotice
        title={UNAVAILABLE_TITLE}
        message="No pudimos obtener los datos de Open-Meteo. Vuelve a intentarlo más tarde."
      />
    );
  }

  const { window, normalPeriod, normalProvenance, departments, provenance } = rainfall.data;
  const hasNormals = departments.some((department) => department.multipleOfNormal !== null);
  const shownDepartment = hasNormals
    ? largestBy(departments, (department) => department.multipleOfNormal)
    : largestBy(departments, (department) => department.rainfallMillimeters);
  if (!shownDepartment || shownDepartment.rainfallMillimeters === null) {
    return (
      <UnavailableDataNotice
        title={UNAVAILABLE_TITLE}
        message="Open-Meteo no tiene la lluvia completa de los últimos 30 días."
      />
    );
  }

  const { normalRainfallMillimeters, multipleOfNormal } = shownDepartment;
  const normalYears = `${normalPeriod.firstYear}–${normalPeriod.lastYear}`;

  return (
    <KeyFigureTile title={`Lluvia en ${placeName(shownDepartment)} · últimos 30 días`}>
      <KeyFigureValue>{formatRainfall(shownDepartment.rainfallMillimeters)} mm</KeyFigureValue>
      {multipleOfNormal === null ? null : (
        <p className="w-fit rounded-full bg-status-critical-surface px-2.5 py-0.5 text-xs font-medium text-status-critical-text">
          {formatMultipleOfNormal(multipleOfNormal)} veces el promedio
        </p>
      )}
      <p className="text-sm text-muted-foreground">{formatDateRange(window.from, window.until)}.</p>
      <p className="text-sm">
        {normalRainfallMillimeters === null
          ? `Todavía no hay promedio ${normalYears} para comparar.`
          : `El promedio ${normalYears} para las mismas fechas es ${formatRainfall(normalRainfallMillimeters)} mm.`}
      </p>
      <div className="mt-auto flex flex-col gap-1">
        <SourceTag
          source={provenance.source}
          dateLabel={formatShortDate(provenance.observedAt)}
          kind={provenance.kind}
        />
        {normalRainfallMillimeters === null ? null : (
          <RainfallAverageSourceTag
            normalPeriod={normalPeriod}
            normalProvenance={normalProvenance}
          />
        )}
        <p className="text-xs text-muted-foreground">
          {hasNormals
            ? `La capital con más lluvia frente a su promedio ${normalYears} entre las 25 capitales. El promedio lo calcula Harvest Watch con ERA5.`
            : "La capital con más lluvia entre las 25 capitales."}
        </p>
      </div>
    </KeyFigureTile>
  );
}

function placeName({ capitalName, departmentName }: DepartmentRainfallSummary): string {
  return capitalName === departmentName ? capitalName : `${capitalName} (${departmentName})`;
}

function largestBy(
  departments: readonly DepartmentRainfallSummary[],
  valueOf: (department: DepartmentRainfallSummary) => number | null,
): DepartmentRainfallSummary | null {
  let largest: DepartmentRainfallSummary | null = null;
  for (const department of departments) {
    const value = valueOf(department);
    if (value !== null && (largest === null || value > (valueOf(largest) ?? -Infinity))) {
      largest = department;
    }
  }
  return largest;
}
