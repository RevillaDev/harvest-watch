import { formatShortDate } from "~/shared/lib/format-date";
import { KeyFigureTile, KeyFigureValue } from "~/shared/ui/molecules/KeyFigureTile";
import { SourceTag } from "~/shared/ui/molecules/SourceTag";
import { UnavailableDataNotice } from "~/shared/ui/molecules/UnavailableDataNotice";

import type { DepartmentForecastBlock } from "../../../application/use-cases/get-department-forecast";
import type { DepartmentRainfallBlock } from "../../../application/use-cases/get-department-rainfall";
import { RainfallAverageSourceTag } from "../molecules/RainfallAverageSourceTag";
import { formatDateRange, formatMultipleOfNormal, formatRainfall } from "../rainfall-format";

const RAINFALL_TITLE = "Lluvia últimos 30 días";
const FORECAST_TITLE = "Pronóstico 7 días";
const UNAVAILABLE_MESSAGE =
  "No pudimos obtener los datos de Open-Meteo. Vuelve a intentarlo más tarde.";

type RegionWeatherTilesProps = {
  departmentCode: string;
  rainfall: DepartmentRainfallBlock;
  forecast: DepartmentForecastBlock;
};

export function RegionWeatherTiles({
  departmentCode,
  rainfall,
  forecast,
}: RegionWeatherTilesProps) {
  return (
    <>
      <RegionRainfallTile departmentCode={departmentCode} rainfall={rainfall} />
      <RegionForecastTile departmentCode={departmentCode} forecast={forecast} />
    </>
  );
}

function RegionRainfallTile({
  departmentCode,
  rainfall,
}: Pick<RegionWeatherTilesProps, "departmentCode" | "rainfall">) {
  const department =
    rainfall.status === "available"
      ? rainfall.data.departments.find((candidate) => candidate.departmentCode === departmentCode)
      : undefined;
  if (rainfall.status !== "available" || !department || department.rainfallMillimeters === null) {
    return <UnavailableDataNotice title={RAINFALL_TITLE} message={UNAVAILABLE_MESSAGE} />;
  }
  const { window, normalPeriod, normalProvenance, provenance } = rainfall.data;
  const { normalRainfallMillimeters, multipleOfNormal } = department;
  const normalYears = `${normalPeriod.firstYear}–${normalPeriod.lastYear}`;

  return (
    <KeyFigureTile title={RAINFALL_TITLE}>
      <KeyFigureValue>{formatRainfall(department.rainfallMillimeters)} mm</KeyFigureValue>
      {multipleOfNormal === null ? null : (
        <p className="w-fit rounded-full bg-status-critical-surface px-2.5 py-0.5 text-xs font-medium text-status-critical-text">
          {formatMultipleOfNormal(multipleOfNormal)} veces el promedio
        </p>
      )}
      <p className="text-sm">
        {normalRainfallMillimeters === null
          ? `Todavía no hay promedio ${normalYears} para comparar.`
          : `El promedio ${normalYears} para esas fechas es ${formatRainfall(normalRainfallMillimeters)} mm.`}
      </p>
      <p className="text-sm text-muted-foreground">
        Ciudad de {department.capitalName} ·{" "}
        {lowercaseFirst(formatDateRange(window.from, window.until))}.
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
      </div>
    </KeyFigureTile>
  );
}

function RegionForecastTile({
  departmentCode,
  forecast,
}: Pick<RegionWeatherTilesProps, "departmentCode" | "forecast">) {
  const department =
    forecast.status === "available"
      ? forecast.data.departments.find((candidate) => candidate.departmentCode === departmentCode)
      : undefined;
  const firstDay = department?.days[0]?.date;
  const lastDay = department?.days.at(-1)?.date;
  if (
    forecast.status !== "available" ||
    !department ||
    department.totalPrecipitationMillimeters === null ||
    !firstDay ||
    !lastDay
  ) {
    return <UnavailableDataNotice title={FORECAST_TITLE} message={UNAVAILABLE_MESSAGE} />;
  }
  const { provenance } = forecast.data;

  return (
    <KeyFigureTile title={FORECAST_TITLE}>
      <KeyFigureValue>{formatRainfall(department.totalPrecipitationMillimeters)} mm</KeyFigureValue>
      <p className="text-sm text-muted-foreground">
        Lluvia acumulada {lowercaseFirst(formatDateRange(firstDay, lastDay))}.
      </p>
      <div className="mt-auto">
        <SourceTag
          source={provenance.source}
          dateLabel={formatShortDate(provenance.observedAt)}
          kind={provenance.kind}
        />
      </div>
    </KeyFigureTile>
  );
}

function lowercaseFirst(text: string): string {
  return text.charAt(0).toLocaleLowerCase("es") + text.slice(1);
}
