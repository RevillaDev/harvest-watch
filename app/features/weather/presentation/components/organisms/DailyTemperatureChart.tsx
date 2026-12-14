import { useId } from "react";

import { formatShortDate } from "~/shared/lib/format-date";
import { formatDecimal } from "~/shared/lib/format-decimal";
import { cn } from "~/shared/lib/utils";
import { SourceTag } from "~/shared/ui/molecules/SourceTag";
import { UnavailableDataNotice } from "~/shared/ui/molecules/UnavailableDataNotice";

import type { DepartmentForecastBlock } from "../../../application/use-cases/get-department-forecast";
import type { DepartmentTemperaturesBlock } from "../../../application/use-cases/get-department-temperatures";
import {
  addDays,
  type Day,
  dayKey,
  daysBetween,
  formatShortDay,
  lowercaseFirst,
} from "../chart-days";
import { formatDateRange } from "../rainfall-format";

const TITLE = "Temperatura día a día";
const SCALE_STEP_CELSIUS = 5;
const PLOT_HEIGHT = 100;
const DAY_WIDTH = 10;

type ChartDayKind = "observed" | "missing" | "today" | "forecast";
type TemperatureDay = Readonly<{
  date: Day;
  minimumTemperatureCelsius: number | null;
  maximumTemperatureCelsius: number | null;
}>;
type ChartDay = TemperatureDay & Readonly<{ kind: ChartDayKind }>;
type Extreme = Readonly<{ date: Day; celsius: number; isForecast: boolean }>;

const KIND_LABELS: Record<ChartDayKind, string> = {
  observed: "Observado",
  missing: "Sin dato",
  today: "Pronóstico (hoy)",
  forecast: "Pronóstico",
};

type DailyTemperatureChartProps = {
  departmentCode: string;
  temperatures: DepartmentTemperaturesBlock;
  forecast: DepartmentForecastBlock;
};

export function DailyTemperatureChart({
  departmentCode,
  temperatures,
  forecast,
}: DailyTemperatureChartProps) {
  const headingId = useId();
  const department =
    temperatures.status === "available"
      ? temperatures.data.departments.find(
          (candidate) => candidate.departmentCode === departmentCode,
        )
      : undefined;
  if (temperatures.status !== "available" || !department || department.days.length === 0) {
    return (
      <UnavailableDataNotice
        title={TITLE}
        message="No pudimos obtener la temperatura diaria de Open-Meteo. Vuelve a intentarlo más tarde."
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
  const period = lowercaseFirst(formatDateRange(firstDay.date, lastDay.date));
  const hottest = findExtreme(chartDays, (day) => day.maximumTemperatureCelsius, "highest");
  const coldest = findExtreme(chartDays, (day) => day.minimumTemperatureCelsius, "lowest");
  const scaleMinimum =
    Math.floor((coldest?.celsius ?? 0) / SCALE_STEP_CELSIUS) * SCALE_STEP_CELSIUS;
  const scaleMaximum = Math.max(
    scaleMinimum + SCALE_STEP_CELSIUS,
    Math.ceil((hottest?.celsius ?? 0) / SCALE_STEP_CELSIUS) * SCALE_STEP_CELSIUS,
  );
  const toY = (celsius: number) =>
    PLOT_HEIGHT - ((celsius - scaleMinimum) / (scaleMaximum - scaleMinimum)) * PLOT_HEIGHT;
  const extremes = describeExtremes(hottest, coldest);
  const todayIndex = chartDays.findIndex((chartDay) => chartDay.kind === "today");
  const scaleTicks = Array.from(
    { length: (scaleMaximum - scaleMinimum) / SCALE_STEP_CELSIUS + 1 },
    (_, step) => scaleMaximum - step * SCALE_STEP_CELSIUS,
  );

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
            °C · Ciudad de {department.capitalName} · {period}.
          </p>
        </div>
        <ul aria-label="Leyenda" className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <li className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="h-0.75 w-3.5 rounded-full bg-chart-2" />
            Máxima
          </li>
          <li className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="h-0.75 w-3.5 rounded-full bg-chart-1" />
            Mínima
          </li>
          <li className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="w-3.5 border-t-2 border-dashed border-muted-foreground"
            />
            Pronóstico (línea punteada)
          </li>
        </ul>
      </div>
      <div className="flex gap-2">
        <div
          aria-hidden="true"
          className="mt-5 flex h-48 flex-col justify-between text-right text-xs text-muted-foreground tabular-nums"
        >
          {scaleTicks.map((tick) => (
            <span key={tick}>{formatDecimal(tick, 0)}</span>
          ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div
            role="img"
            aria-label={`Temperatura máxima y mínima en la ciudad de ${department.capitalName} ${period}.${extremes ? ` ${extremes}` : ""}`}
            className="relative mt-5 h-48 border-b border-border"
          >
            <svg
              aria-hidden="true"
              viewBox={`0 0 ${chartDays.length * DAY_WIDTH} ${PLOT_HEIGHT}`}
              preserveAspectRatio="none"
              className="absolute inset-0 size-full overflow-visible"
            >
              {todayIndex === -1 ? null : (
                <line
                  x1={todayIndex * DAY_WIDTH + DAY_WIDTH / 2}
                  x2={todayIndex * DAY_WIDTH + DAY_WIDTH / 2}
                  y1={0}
                  y2={PLOT_HEIGHT}
                  vectorEffect="non-scaling-stroke"
                  className="stroke-border"
                  strokeWidth={1}
                />
              )}
              <TemperatureLine
                chartDays={chartDays}
                read={(day) => day.maximumTemperatureCelsius}
                toY={toY}
                className="stroke-chart-2"
              />
              <TemperatureLine
                chartDays={chartDays}
                read={(day) => day.minimumTemperatureCelsius}
                toY={toY}
                className="stroke-chart-1"
              />
            </svg>
            {todayIndex === -1 ? null : (
              <span
                aria-hidden="true"
                className="absolute -top-5 -translate-x-1/2 text-xs text-muted-foreground"
                style={{ left: `${((todayIndex + 0.5) / chartDays.length) * 100}%` }}
              >
                Hoy
              </span>
            )}
            <div className="absolute inset-0 flex">
              {chartDays.map((chartDay) => (
                <DayHoverTarget key={dayKey(chartDay.date)} chartDay={chartDay} />
              ))}
            </div>
          </div>
          <div aria-hidden="true" className="flex justify-between text-xs text-muted-foreground">
            <span>{formatShortDay(firstDay.date)}</span>
            <span>{formatShortDay(lastDay.date)}</span>
          </div>
        </div>
      </div>
      {extremes ? <p className="text-sm text-muted-foreground">{extremes}</p> : null}
      <DailyTemperatureTable
        caption={`Temperatura máxima y mínima diaria en la ciudad de ${department.capitalName}, en °C`}
        chartDays={chartDays}
      />
      <div className="flex flex-col gap-1">
        <SourceTag
          source={temperatures.data.provenance.source}
          dateLabel={formatShortDate(temperatures.data.provenance.observedAt)}
          kind={temperatures.data.provenance.kind}
        />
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

type TemperatureLineProps = {
  chartDays: readonly ChartDay[];
  read: (day: ChartDay) => number | null;
  toY: (celsius: number) => number;
  className: string;
};

function TemperatureLine({ chartDays, read, toY, className }: TemperatureLineProps) {
  return (
    <g className={cn("fill-none", className)}>
      {splitIntoSegments(chartDays, read).map((segment) => (
        <polyline
          key={dayKey(segment.days[0].date)}
          points={segment.days
            .map((day) => {
              const index = chartDays.indexOf(day);
              const celsius = read(day) ?? 0;
              return `${index * DAY_WIDTH + DAY_WIDTH / 2},${toY(celsius)}`;
            })
            .join(" ")}
          vectorEffect="non-scaling-stroke"
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
          strokeDasharray={segment.isForecast ? "4 3" : undefined}
        />
      ))}
    </g>
  );
}

function DayHoverTarget({ chartDay }: { chartDay: ChartDay }) {
  return (
    <div className="group relative h-full flex-1 hover:bg-muted/40">
      <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 rounded-md border border-border bg-popover px-2 py-1 text-xs whitespace-nowrap text-popover-foreground shadow-sm group-hover:block">
        {formatShortDay(chartDay.date)}: máx{" "}
        {formatCelsiusOrMissing(chartDay.maximumTemperatureCelsius)} · mín{" "}
        {formatCelsiusOrMissing(chartDay.minimumTemperatureCelsius)} · {KIND_LABELS[chartDay.kind]}
      </span>
    </div>
  );
}

function DailyTemperatureTable({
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
                Máxima
              </th>
              <th scope="col" className="px-3 py-2 text-right font-medium">
                Mínima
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
                  {formatTableCelsius(chartDay.maximumTemperatureCelsius)}
                </td>
                <td className="px-3 py-1.5 text-right">
                  {formatTableCelsius(chartDay.minimumTemperatureCelsius)}
                </td>
                <td className="px-3 py-1.5">{KIND_LABELS[chartDay.kind]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

function buildChartDays(
  observedDays: readonly TemperatureDay[],
  forecastDays: readonly TemperatureDay[],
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

  return Array.from({ length: dayCount }, (_, offset): ChartDay => {
    const date = addDays(firstObserved.date, offset);
    const key = dayKey(date);
    const forecastDay = forecastByDay.get(key);
    if (forecastDay) {
      return {
        ...temperaturesOf(forecastDay),
        date,
        kind: key === todayKey ? "today" : "forecast",
      };
    }
    const observedDay = observedByDay.get(key);
    if (
      observedDay &&
      observedDay.minimumTemperatureCelsius !== null &&
      observedDay.maximumTemperatureCelsius !== null
    ) {
      return { ...temperaturesOf(observedDay), date, kind: "observed" };
    }
    return {
      date,
      minimumTemperatureCelsius: null,
      maximumTemperatureCelsius: null,
      kind: "missing",
    };
  });
}

function temperaturesOf(day: TemperatureDay) {
  return {
    minimumTemperatureCelsius: day.minimumTemperatureCelsius,
    maximumTemperatureCelsius: day.maximumTemperatureCelsius,
  };
}

function splitIntoSegments(
  chartDays: readonly ChartDay[],
  read: (day: ChartDay) => number | null,
): { days: ChartDay[]; isForecast: boolean }[] {
  const segments: { days: ChartDay[]; isForecast: boolean }[] = [];
  for (const chartDay of chartDays) {
    if (read(chartDay) === null) {
      continue;
    }
    const isForecast = chartDay.kind === "today" || chartDay.kind === "forecast";
    const current = segments.at(-1);
    const previous = current?.days.at(-1);
    const isNextDay = previous !== undefined && daysBetween(previous.date, chartDay.date) === 1;
    if (current && isNextDay && current.isForecast === isForecast) {
      current.days.push(chartDay);
    } else {
      segments.push({ days: [chartDay], isForecast });
    }
  }
  return segments;
}

function findExtreme(
  chartDays: readonly ChartDay[],
  read: (day: ChartDay) => number | null,
  direction: "highest" | "lowest",
): Extreme | null {
  let extreme: Extreme | null = null;
  for (const chartDay of chartDays) {
    const celsius = read(chartDay);
    if (celsius === null) {
      continue;
    }
    const isMoreExtreme =
      extreme === null ||
      (direction === "highest" ? celsius > extreme.celsius : celsius < extreme.celsius);
    if (isMoreExtreme) {
      extreme = {
        date: chartDay.date,
        celsius,
        isForecast: chartDay.kind === "today" || chartDay.kind === "forecast",
      };
    }
  }
  return extreme;
}

function describeExtremes(hottest: Extreme | null, coldest: Extreme | null): string | null {
  if (!hottest || !coldest) {
    return null;
  }
  return `Máxima más alta: ${describeExtreme(hottest)}. Mínima más baja: ${describeExtreme(coldest)}.`;
}

function describeExtreme(extreme: Extreme): string {
  const description = `${formatCelsius(extreme.celsius)} el ${formatShortDay(extreme.date)}`;
  return extreme.isForecast ? `${description} (pronóstico)` : description;
}

function formatCelsius(celsius: number): string {
  return `${formatDecimal(celsius, Number.isInteger(celsius) ? 0 : 1)} °C`;
}

function formatCelsiusOrMissing(celsius: number | null): string {
  return celsius === null ? "sin dato" : formatCelsius(celsius);
}

function formatTableCelsius(celsius: number | null): string {
  return celsius === null ? "Sin dato" : formatDecimal(celsius, 1);
}
