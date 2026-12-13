import { useId } from "react";

import { formatShortDate } from "~/shared/lib/format-date";
import { formatSignedDecimal } from "~/shared/lib/format-decimal";
import { SourceTag } from "~/shared/ui/molecules/SourceTag";

import type {
  RegionAnomalySeries,
  WeeklyAnomalyPoint,
  WeeklyOceanAnomalySeries,
} from "../../../application/use-cases/get-weekly-ocean-anomaly-series";
import { NINO_REGION_LABELS } from "../nino-region-labels";

type WeekCenter = WeeklyAnomalyPoint["weekCenter"];

type WeeklyAnomalyChartProps = {
  year: number;
  weeklySeries: WeeklyOceanAnomalySeries;
};

const SHORT_MONTH_NAMES = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "set",
  "oct",
  "nov",
  "dic",
];
const MAX_TICK_COUNT = 9;
const MIN_END_LABEL_GAP_PERCENT = 16;

export function WeeklyAnomalyChart({ year, weeklySeries }: WeeklyAnomalyChartProps) {
  const headingId = useId();
  const title = `Anomalía semanal en ${year}`;
  const seriesWithPoints = weeklySeries.series.filter((series) => series.points.length > 0);

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 text-card-foreground"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2 id={headingId} className="text-base font-semibold">
          {title}
        </h2>
        <ChartLegend series={weeklySeries.series} />
      </div>
      {seriesWithPoints.length === 0 ? (
        <p className="text-sm text-muted-foreground">NOAA todavía no publica semanas de {year}.</p>
      ) : (
        <>
          <ChartPlot year={year} series={seriesWithPoints} />
          <WeeklyAnomalyTable caption={`${title}, en °C`} series={weeklySeries.series} />
          <SourceTag
            source={weeklySeries.provenance.source}
            dateLabel={describePeriod(seriesWithPoints)}
            kind={weeklySeries.provenance.kind}
          />
        </>
      )}
    </section>
  );
}

function ChartLegend({ series }: { series: readonly RegionAnomalySeries[] }) {
  return (
    <ul aria-label="Leyenda" className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
      {series.map(({ region }) => (
        <li key={region} className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className={`h-0.5 w-4 rounded-full ${NINO_REGION_LABELS[region].swatchClassName}`}
          />
          {NINO_REGION_LABELS[region].name}
        </li>
      ))}
    </ul>
  );
}

function ChartPlot({ year, series }: { year: number; series: readonly RegionAnomalySeries[] }) {
  const scale = createAnomalyScale(series.flatMap(({ points }) => points));
  const endLabels = placeEndLabels(series, scale);

  return (
    <div className="h-64 pt-2 pr-20 pb-6 pl-8 sm:h-72">
      <div role="img" aria-label={describeSeries(series)} className="relative size-full">
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full overflow-visible"
        >
          {scale.ticks.map((tick) => (
            <line
              key={tick}
              x1={0}
              x2={100}
              y1={scale.toPercent(tick)}
              y2={scale.toPercent(tick)}
              vectorEffect="non-scaling-stroke"
              className={tick === 0 ? "stroke-muted-foreground" : "stroke-border"}
              strokeWidth={1}
            />
          ))}
          {series.map(({ region, points }) => (
            <polyline
              key={region}
              points={points
                .map(
                  (point) =>
                    `${positionInYear(point.weekCenter, year)},${scale.toPercent(point.anomalyCelsius)}`,
                )
                .join(" ")}
              fill="none"
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              className={NINO_REGION_LABELS[region].lineClassName}
            />
          ))}
        </svg>
        {scale.ticks.map((tick) => (
          <span
            key={tick}
            aria-hidden="true"
            className="absolute right-full mr-2 -translate-y-1/2 text-xs text-muted-foreground tabular-nums"
            style={{ top: `${scale.toPercent(tick)}%` }}
          >
            {formatSignedDecimal(tick, 0)}
          </span>
        ))}
        {SHORT_MONTH_NAMES.map((monthName, monthIndex) => (
          <span
            key={monthName}
            aria-hidden="true"
            className={`absolute top-full mt-1.5 text-xs text-muted-foreground ${monthIndex % 2 === 1 ? "hidden sm:block" : ""}`}
            style={{ left: `${positionInYear({ year, month: monthIndex + 1, day: 1 }, year)}%` }}
          >
            {monthName}
          </span>
        ))}
        {endLabels.map((endLabel) => (
          <span
            key={endLabel.region}
            aria-hidden="true"
            className={`absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-card ${NINO_REGION_LABELS[endLabel.region].swatchClassName}`}
            style={{ left: `${endLabel.xPercent}%`, top: `${endLabel.pointYPercent}%` }}
          />
        ))}
        {endLabels.map((endLabel) => (
          <span
            key={endLabel.region}
            aria-hidden="true"
            className="absolute ml-3 flex -translate-y-1/2 flex-col text-xs leading-tight whitespace-nowrap"
            style={{ left: `${endLabel.xPercent}%`, top: `${endLabel.labelYPercent}%` }}
          >
            <span className="text-muted-foreground">
              {NINO_REGION_LABELS[endLabel.region].name}
            </span>
            <span className="font-medium text-foreground tabular-nums">
              {formatSignedDecimal(endLabel.anomalyCelsius, 1)} °C
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

function WeeklyAnomalyTable({
  caption,
  series,
}: {
  caption: string;
  series: readonly RegionAnomalySeries[];
}) {
  const weeks = listWeeks(series);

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
                Semana
              </th>
              {series.map(({ region }) => (
                <th key={region} scope="col" className="px-3 py-2 text-right font-medium">
                  {NINO_REGION_LABELS[region].name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week) => (
              <tr key={toDayKey(week)} className="border-t border-border">
                <th scope="row" className="px-3 py-1.5 font-normal">
                  {formatShortDate(week)}
                </th>
                {series.map(({ region, points }) => (
                  <td key={region} className="px-3 py-1.5 text-right">
                    {formatAnomalyOfWeek(points, week)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

type AnomalyScale = Readonly<{
  ticks: readonly number[];
  toPercent: (anomalyCelsius: number) => number;
}>;

function createAnomalyScale(points: readonly WeeklyAnomalyPoint[]): AnomalyScale {
  const values = points.map((point) => point.anomalyCelsius);
  const lowest = Math.min(0, ...values);
  const highest = Math.max(0, ...values);
  const step = Math.max(1, Math.ceil((highest - lowest) / (MAX_TICK_COUNT - 1)));
  const minimum = Math.floor(lowest / step) * step;
  const maximum = Math.max(Math.ceil(highest / step) * step, minimum + step);

  const ticks: number[] = [];
  for (let tick = minimum; tick <= maximum; tick += step) {
    ticks.push(tick);
  }

  return {
    ticks,
    toPercent: (anomalyCelsius) => ((maximum - anomalyCelsius) / (maximum - minimum)) * 100,
  };
}

type EndLabel = Readonly<{
  region: RegionAnomalySeries["region"];
  anomalyCelsius: number;
  xPercent: number;
  pointYPercent: number;
  labelYPercent: number;
}>;

// Labels at the line ends are pushed apart vertically so two close values never overlap; the dot
// stays on the real value.
function placeEndLabels(series: readonly RegionAnomalySeries[], scale: AnomalyScale): EndLabel[] {
  const labels = series
    .map(({ region, points }) => ({ region, lastPoint: points.at(-1) }))
    .filter(
      (entry): entry is { region: RegionAnomalySeries["region"]; lastPoint: WeeklyAnomalyPoint } =>
        entry.lastPoint !== undefined,
    )
    .map(({ region, lastPoint }) => ({
      region,
      anomalyCelsius: lastPoint.anomalyCelsius,
      xPercent: positionInYear(lastPoint.weekCenter, lastPoint.weekCenter.year),
      pointYPercent: scale.toPercent(lastPoint.anomalyCelsius),
      labelYPercent: scale.toPercent(lastPoint.anomalyCelsius),
    }))
    .sort((upper, lower) => upper.pointYPercent - lower.pointYPercent);

  for (let index = 1; index < labels.length; index += 1) {
    const minimumLabelY = labels[index - 1].labelYPercent + MIN_END_LABEL_GAP_PERCENT;
    labels[index].labelYPercent = Math.max(labels[index].labelYPercent, minimumLabelY);
  }
  return labels;
}

function positionInYear({ year, month, day }: WeekCenter, chartYear: number): number {
  const startOfYear = Date.UTC(chartYear, 0, 1);
  const startOfNextYear = Date.UTC(chartYear + 1, 0, 1);
  return ((Date.UTC(year, month - 1, day) - startOfYear) / (startOfNextYear - startOfYear)) * 100;
}

function describeSeries(series: readonly RegionAnomalySeries[]): string {
  return series
    .map(({ region, points }) => {
      const first = points[0];
      const last = points[points.length - 1];
      return (
        `${NINO_REGION_LABELS[region].name} pasó de ${formatSignedDecimal(first.anomalyCelsius, 1)} °C ` +
        `(${formatShortDate(first.weekCenter)}) a ${formatSignedDecimal(last.anomalyCelsius, 1)} °C ` +
        `(${formatShortDate(last.weekCenter)}).`
      );
    })
    .join(" ");
}

function describePeriod(series: readonly RegionAnomalySeries[]): string {
  const [firstWeek, ...otherWeeks] = listWeeks(series);
  const lastWeek = otherWeeks.at(-1) ?? firstWeek;
  const firstWeekLabel =
    firstWeek.year === lastWeek.year
      ? `${firstWeek.day} ${SHORT_MONTH_NAMES[firstWeek.month - 1]}`
      : formatShortDate(firstWeek);
  return `${firstWeekLabel} – ${formatShortDate(lastWeek)}`;
}

function listWeeks(series: readonly RegionAnomalySeries[]): WeekCenter[] {
  const weeksByKey = new Map<string, WeekCenter>();
  for (const { points } of series) {
    for (const { weekCenter } of points) {
      weeksByKey.set(toDayKey(weekCenter), weekCenter);
    }
  }
  return [...weeksByKey.values()].sort((earlier, later) => toUtcTime(earlier) - toUtcTime(later));
}

function formatAnomalyOfWeek(points: readonly WeeklyAnomalyPoint[], week: WeekCenter): string {
  const point = points.find(({ weekCenter }) => toDayKey(weekCenter) === toDayKey(week));
  return point ? formatSignedDecimal(point.anomalyCelsius, 1) : "—";
}

function toDayKey({ year, month, day }: WeekCenter): string {
  return `${year}-${month}-${day}`;
}

function toUtcTime({ year, month, day }: WeekCenter): number {
  return Date.UTC(year, month - 1, day);
}
