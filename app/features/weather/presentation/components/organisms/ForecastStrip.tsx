import { useId } from "react";

import { formatShortDate } from "~/shared/lib/format-date";
import { formatDecimal } from "~/shared/lib/format-decimal";
import { SourceTag } from "~/shared/ui/molecules/SourceTag";
import { UnavailableDataNotice } from "~/shared/ui/molecules/UnavailableDataNotice";

import type { DepartmentForecastBlock } from "../../../application/use-cases/get-department-forecast";

const TITLE = "Pronóstico de los próximos 7 días";
const SHORT_WEEKDAYS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

type ForecastStripProps = {
  departmentCode: string;
  forecast: DepartmentForecastBlock;
};

export function ForecastStrip({ departmentCode, forecast }: ForecastStripProps) {
  const headingId = useId();
  const department =
    forecast.status === "available"
      ? forecast.data.departments.find((candidate) => candidate.departmentCode === departmentCode)
      : undefined;
  if (forecast.status !== "available" || !department) {
    return (
      <UnavailableDataNotice
        title={TITLE}
        message="No pudimos obtener el pronóstico de Open-Meteo. Vuelve a intentarlo más tarde."
      />
    );
  }
  const { provenance } = forecast.data;

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs"
    >
      <div className="flex flex-col gap-1">
        <h2 id={headingId} className="text-base font-semibold">
          {TITLE}
        </h2>
        <p className="text-sm text-muted-foreground">
          Ciudad de {department.capitalName}. Lluvia acumulada del día, probabilidad máxima y
          temperatura mínima / máxima.
        </p>
      </div>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
        {department.days.map((day, index) => (
          <li
            key={`${day.date.year}-${day.date.month}-${day.date.day}`}
            className="flex flex-col gap-1 rounded-lg border border-border p-3 text-sm"
          >
            <span className="font-medium">
              {weekdayOf(day.date)} {day.date.day}
              {index === 0 ? " · hoy" : null}
            </span>
            <span className="text-lg font-semibold tabular-nums">
              {day.precipitationMillimeters === null
                ? "Sin dato"
                : `${formatDecimal(day.precipitationMillimeters, 1)} mm`}
            </span>
            {day.precipitationProbabilityPercentage === null ? null : (
              <span className="text-muted-foreground">
                Prob. {formatDecimal(day.precipitationProbabilityPercentage, 0)} %
              </span>
            )}
            {day.minimumTemperatureCelsius === null ||
            day.maximumTemperatureCelsius === null ? null : (
              <span className="text-muted-foreground tabular-nums">
                {formatDecimal(day.minimumTemperatureCelsius, 0)}° /{" "}
                {formatDecimal(day.maximumTemperatureCelsius, 0)}°
              </span>
            )}
          </li>
        ))}
      </ul>
      <SourceTag
        source={provenance.source}
        dateLabel={formatShortDate(provenance.observedAt)}
        kind={provenance.kind}
      />
    </section>
  );
}

function weekdayOf({ year, month, day }: { year: number; month: number; day: number }): string {
  return SHORT_WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
}
