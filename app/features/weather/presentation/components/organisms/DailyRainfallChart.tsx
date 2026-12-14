import { useId } from "react";

import { formatShortDate } from "~/shared/lib/format-date";
import { formatDecimal } from "~/shared/lib/format-decimal";
import { cn } from "~/shared/lib/utils";
import { SourceTag } from "~/shared/ui/molecules/SourceTag";
import { UnavailableDataNotice } from "~/shared/ui/molecules/UnavailableDataNotice";

import type { DepartmentForecastBlock } from "../../../application/use-cases/get-department-forecast";
import type { DepartmentRainfallBlock } from "../../../application/use-cases/get-department-rainfall";
import { RainfallAverageSourceTag } from "../molecules/RainfallAverageSourceTag";
import { formatDateRange } from "../rainfall-format";

const TITLE = "Lluvia día a día";
const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;
const SCALE_STEP_MILLIMETERS = 10;

type Day = Readonly<{ year: number; month: number; day: number }>;
type ChartDayKind = "observed" | "missing" | "today" | "forecast";
type ChartDay = Readonly<{ date: Day; millimeters: number | null; kind: ChartDayKind }>;

const KIND_PRESENTATION: Record<ChartDayKind, Readonly<{ label: string; barClassName: string }>> = {
  observed: { label: "Observado", barClassName: "bg-rain-observed" },
  missing: { label: "Sin dato", barClassName: "bg-muted" },
  today: { label: "Pronóstico (hoy)", barClassName: "bg-rain-today" },
  forecast: { label: "Pronóstico", barClassName: "bg-rain-forecast" },
};

const LEGEND: readonly Readonly<{ label: string; swatchClassName: string }>[] = [
  { label: "Observado", swatchClassName: "bg-rain-observed" },
  { label: "Sin dato", swatchClassName: "bg-muted" },
  { label: "Pronóstico", swatchClassName: "bg-rain-forecast" },
  { label: "Hoy", swatchClassName: "bg-rain-today" },
];

type DailyRainfallChartProps = {
  departmentCode: string;
  rainfall: DepartmentRainfallBlock;
  forecast: DepartmentForecastBlock;
};

export function DailyRainfallChart({
  departmentCode,
  rainfall,
  forecast,
}: DailyRainfallChartProps) {
  const headingId = useId();
  const department =
    rainfall.status === "available"
      ? rainfall.data.departments.find((candidate) => candidate.departmentCode === departmentCode)
      : undefined;
  if (rainfall.status !== "available" || !department || department.days.length === 0) {
    return (
      <UnavailableDataNotice
        title={TITLE}
        message="No pudimos obtener la lluvia diaria de Open-Meteo. Vuelve a intentarlo más tarde."
      />
    );
  }
  const forecastDepartment =
    forecast.status === "available"
      ? forecast.data.departments.find((candidate) => candidate.departmentCode === departmentCode)
      : undefined;
  const chartDays = buildChartDays(department.days, forecastDepartment?.days ?? []);
  const [firstDay] = chartDays;
  const lastDay = chartDays.at(-1);
  if (!firstDay || !lastDay) {
    return null;
  }
  const period = formatDateRange(firstDay.date, lastDay.date);
  const wettestDay = findWettestDay(chartDays);
  const scaleMaximum = Math.max(
    SCALE_STEP_MILLIMETERS,
    Math.ceil((wettestDay?.millimeters ?? 0) / SCALE_STEP_MILLIMETERS) * SCALE_STEP_MILLIMETERS,
  );
  const normalPerDay =
    department.normalRainfallMillimeters === null
      ? null
      : department.normalRainfallMillimeters / department.days.length;
  const { normalPeriod } = rainfall.data;
  const tableCaption = `Lluvia diaria en la ciudad de ${department.capitalName}, en mm`;

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <div className="flex flex-col gap-1">
          <h2 id={headingId} className="text-base font-semibold">
            {TITLE}
          </h2>
          <p className="text-sm text-muted-foreground">
            mm por día · Ciudad de {department.capitalName} · {lowercaseFirst(period)}.
          </p>
        </div>
        <ul aria-label="Leyenda" className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {LEGEND.map((entry) => (
            <li key={entry.label} className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className={cn("size-3 rounded-sm", entry.swatchClassName)} />
              {entry.label}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex gap-2">
        <div
          aria-hidden="true"
          className="flex h-48 flex-col justify-between text-right text-xs text-muted-foreground tabular-nums"
        >
          <span>{formatDecimal(scaleMaximum, 0)}</span>
          <span>{formatDecimal(scaleMaximum / 2, 0)}</span>
          <span>0</span>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div
            role="img"
            aria-label={describeChart(department.capitalName, period, wettestDay)}
            className="relative flex h-48 items-end gap-0.5 border-b border-border"
          >
            {normalPerDay === null ? null : (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 border-t-2 border-dashed border-muted-foreground"
                style={{ bottom: `${Math.min(100, (normalPerDay / scaleMaximum) * 100)}%` }}
              />
            )}
            {chartDays.map((chartDay) => (
              <RainBar
                key={dayKey(chartDay.date)}
                chartDay={chartDay}
                scaleMaximum={scaleMaximum}
              />
            ))}
          </div>
          <div aria-hidden="true" className="flex justify-between text-xs text-muted-foreground">
            <span>{formatShortDay(firstDay.date)}</span>
            <span>{formatShortDay(lastDay.date)}</span>
          </div>
        </div>
      </div>
      {normalPerDay === null ? (
        <p className="text-sm text-muted-foreground">
          Todavía no hay promedio {normalPeriod.firstYear}–{normalPeriod.lastYear} para comparar.
        </p>
      ) : (
        <p className="text-sm text-muted-foreground">
          Promedio {normalPeriod.firstYear}–{normalPeriod.lastYear}:{" "}
          {formatDecimal(normalPerDay, 1)} mm por día para esas fechas (línea punteada).
        </p>
      )}
      <DailyRainfallTable caption={tableCaption} chartDays={chartDays} />
      <div className="flex flex-col gap-1">
        <SourceTag
          source={rainfall.data.provenance.source}
          dateLabel={formatShortDate(rainfall.data.provenance.observedAt)}
          kind={rainfall.data.provenance.kind}
        />
        {normalPerDay === null ? null : (
          <RainfallAverageSourceTag
            normalPeriod={normalPeriod}
            normalProvenance={rainfall.data.normalProvenance}
          />
        )}
        {forecast.status === "available" ? (
          <SourceTag
            source={forecast.data.provenance.source}
            dateLabel={formatShortDate(forecast.data.provenance.observedAt)}
            kind={forecast.data.provenance.kind}
          />
        ) : null}
      </div>
    </section>
  );
}

function RainBar({ chartDay, scaleMaximum }: { chartDay: ChartDay; scaleMaximum: number }) {
  const presentation = KIND_PRESENTATION[chartDay.kind];
  const heightPercentage =
    chartDay.millimeters === null ? 2 : Math.max(1, (chartDay.millimeters / scaleMaximum) * 100);

  return (
    <div className="group relative flex h-full flex-1 items-end">
      <div
        className={cn("w-full rounded-t-sm", presentation.barClassName)}
        style={{ height: `${heightPercentage}%` }}
      />
      <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 rounded-md border border-border bg-popover px-2 py-1 text-xs whitespace-nowrap text-popover-foreground shadow-sm group-hover:block">
        {formatShortDay(chartDay.date)}: {formatMillimeters(chartDay.millimeters)} ·{" "}
        {presentation.label}
      </span>
    </div>
  );
}

function DailyRainfallTable({
  caption,
  chartDays,
}: {
  caption: string;
  chartDays: readonly ChartDay[];
}) {
  return (
    <details className="text-sm">
      <summary className="w-fit cursor-pointer rounded-sm text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
        Ver los datos en tabla
      </summary>
      <div className="mt-3 max-h-80 overflow-y-auto rounded-lg border border-border">
        <table className="w-full text-left tabular-nums">
          <caption className="sr-only">{caption}</caption>
          <thead className="sticky top-0 bg-muted">
            <tr>
              <th scope="col" className="px-3 py-2 font-medium">
                Día
              </th>
              <th scope="col" className="px-3 py-2 text-right font-medium">
                mm
              </th>
              <th scope="col" className="px-3 py-2 font-medium">
                Tipo
              </th>
            </tr>
          </thead>
          <tbody>
            {chartDays.map((chartDay) => (
              <tr key={dayKey(chartDay.date)} className="border-t border-border">
                <th scope="row" className="px-3 py-1.5 font-normal">
                  {formatShortDate(chartDay.date)}
                </th>
                <td className="px-3 py-1.5 text-right">
                  {chartDay.millimeters === null
                    ? "Sin dato"
                    : formatDecimal(chartDay.millimeters, 1)}
                </td>
                <td className="px-3 py-1.5">{KIND_PRESENTATION[chartDay.kind].label}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

function buildChartDays(
  observedDays: readonly Readonly<{ date: Day; precipitationMillimeters: number | null }>[],
  forecastDays: readonly Readonly<{ date: Day; precipitationMillimeters: number | null }>[],
): ChartDay[] {
  const [firstObserved] = observedDays;
  const lastDay = forecastDays.at(-1)?.date ?? observedDays.at(-1)?.date;
  if (!firstObserved || !lastDay) {
    return [];
  }
  const observedByDay = new Map(observedDays.map((day) => [dayKey(day.date), day]));
  const forecastByDay = new Map(forecastDays.map((day) => [dayKey(day.date), day]));
  const todayKey = forecastDays[0] ? dayKey(forecastDays[0].date) : null;
  const dayCount = daysBetween(firstObserved.date, lastDay) + 1;

  return Array.from({ length: dayCount }, (_, offset) => {
    const date = addDays(firstObserved.date, offset);
    const key = dayKey(date);
    const forecastDay = forecastByDay.get(key);
    if (forecastDay) {
      return {
        date,
        millimeters: forecastDay.precipitationMillimeters,
        kind: key === todayKey ? "today" : "forecast",
      };
    }
    const observedDay = observedByDay.get(key);
    if (observedDay && observedDay.precipitationMillimeters !== null) {
      return { date, millimeters: observedDay.precipitationMillimeters, kind: "observed" };
    }
    return { date, millimeters: null, kind: "missing" };
  });
}

function findWettestDay(chartDays: readonly ChartDay[]): ChartDay | null {
  return chartDays.reduce<ChartDay | null>(
    (wettest, chartDay) =>
      chartDay.millimeters !== null &&
      (wettest === null || chartDay.millimeters > (wettest.millimeters ?? 0))
        ? chartDay
        : wettest,
    null,
  );
}

function describeChart(capitalName: string, period: string, wettestDay: ChartDay | null): string {
  const description = `Lluvia diaria en la ciudad de ${capitalName} ${lowercaseFirst(period)}.`;
  return wettestDay?.millimeters
    ? `${description} Día más lluvioso: ${formatShortDay(wettestDay.date)}, ${formatMillimeters(wettestDay.millimeters)}.`
    : description;
}

function formatMillimeters(millimeters: number | null): string {
  return millimeters === null ? "sin dato" : `${formatDecimal(millimeters, 1)} mm`;
}

function formatShortDay(date: Day): string {
  return formatShortDate(date).replace(` ${date.year}`, "");
}

function dayKey({ year, month, day }: Day): string {
  return `${year}-${month}-${day}`;
}

function toUtc({ year, month, day }: Day): number {
  return Date.UTC(year, month - 1, day);
}

function daysBetween(from: Day, until: Day): number {
  return Math.round((toUtc(until) - toUtc(from)) / DAY_IN_MILLISECONDS);
}

function addDays(date: Day, days: number): Day {
  const moved = new Date(toUtc(date) + days * DAY_IN_MILLISECONDS);
  return { year: moved.getUTCFullYear(), month: moved.getUTCMonth() + 1, day: moved.getUTCDate() };
}

function lowercaseFirst(text: string): string {
  return text.charAt(0).toLocaleLowerCase("es") + text.slice(1);
}
