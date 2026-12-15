import { useId } from "react";

import { formatMonthName, formatShortDate } from "~/shared/lib/format-date";
import { formatDecimal } from "~/shared/lib/format-decimal";
import { cn } from "~/shared/lib/utils";
import { SourceTag } from "~/shared/ui/molecules/SourceTag";
import { UnavailableDataNotice } from "~/shared/ui/molecules/UnavailableDataNotice";

import type {
  LimaWholesaleCrop,
  LimaWholesalePrices,
  LimaWholesalePricesBlock,
  LimaWholesaleVarietyPrices,
} from "../../../application/use-cases/get-lima-wholesale-prices";

type ChartCopy = {
  title: string;
  foodPhrase: string;
  describePeakSubject: (varietyName: string) => string;
};

const CHART_COPY: Record<LimaWholesaleCrop, ChartCopy> = {
  potato: {
    title: "Papa en mercados mayoristas de Lima",
    foodPhrase: "de la papa",
    describePeakSubject: (varietyName) => `La ${varietyName.toLocaleLowerCase("es")}`,
  },
  lemon: {
    title: "Limón sutil en mercados mayoristas de Lima",
    foodPhrase: "del limón sutil",
    describePeakSubject: () => "El limón sutil",
  },
};
const PLOT_HEIGHT = 100;
const MONTH_WIDTH = 10;
const END_LABEL_MINIMUM_GAP_PERCENTAGE = 9;
const NARROW_MONTH_LABEL_STEP = 3;

const SERIES_COLORS: readonly { line: string; swatch: string }[] = [
  { line: "stroke-chart-1", swatch: "bg-chart-1" },
  { line: "stroke-chart-2", swatch: "bg-chart-2" },
  { line: "stroke-chart-3", swatch: "bg-chart-3" },
];
const FALLBACK_COLOR = { line: "stroke-muted-foreground", swatch: "bg-muted-foreground" };

type Month = LimaWholesalePrices["months"][number];

type LimaWholesalePriceChartProps = {
  crop: LimaWholesaleCrop;
  prices: LimaWholesalePricesBlock;
  children?: React.ReactNode;
};

export function LimaWholesalePriceChart({ crop, prices, children }: LimaWholesalePriceChartProps) {
  const headingId = useId();
  const { title, foodPhrase, describePeakSubject } = CHART_COPY[crop];
  if (prices.status === "unavailable") {
    return (
      <UnavailableDataNotice
        title={title}
        message="No pudimos obtener los precios diarios de FrutiData. Vuelve a intentarlo más tarde."
      />
    );
  }

  const { year, months, firstDay, lastDay, varieties, provenance } = prices.data;
  const colorOf = (varietyName: string) =>
    SERIES_COLORS[varieties.findIndex((variety) => variety.name === varietyName)] ?? FALLBACK_COLOR;
  const currentMonth = months.at(-1);
  const partialMonthNote = describePartialMonth(lastDay);
  const scaleMaximum = Math.max(
    1,
    Math.ceil(Math.max(...varieties.flatMap((variety) => numbersOf(variety.monthlyAverages)))),
  );
  const toTopPercentage = (price: number) => 100 - (price / scaleMaximum) * 100;
  const scaleTicks = Array.from({ length: scaleMaximum + 1 }, (_, step) => scaleMaximum - step);
  const endLabels = spreadEndLabels(
    varieties.flatMap((variety) => {
      const latestAverage = variety.monthlyAverages.at(-1);
      return latestAverage === null || latestAverage === undefined
        ? []
        : [{ name: variety.name, price: latestAverage, top: toTopPercentage(latestAverage) }];
    }),
  );
  const highestPeak = findHighestPeak(varieties);
  const hasSeveralLines = varieties.length > 1;

  return (
    <section
      aria-labelledby={headingId}
      className="@container flex flex-col gap-4 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <div className="flex flex-col gap-1">
          <h2 id={headingId} className="text-base font-semibold">
            {title}, {year}
          </h2>
          <p className="text-sm text-muted-foreground">
            Promedio mensual por kg, en soles.
            {partialMonthNote && currentMonth
              ? ` ${formatMonthName(currentMonth.month)}: ${partialMonthNote}.`
              : null}
          </p>
        </div>
        {hasSeveralLines ? (
          <ul aria-label="Leyenda" className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {varieties.map((variety) => (
              <li key={variety.name} className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className={cn("h-0.75 w-3.5 rounded-full", colorOf(variety.name).swatch)}
                />
                {variety.name}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <div className="flex gap-2">
        <div
          aria-hidden="true"
          className="flex h-56 flex-col justify-between text-right text-xs whitespace-nowrap text-muted-foreground tabular-nums"
        >
          {scaleTicks.map((tick) => (
            <span key={tick} className="-my-2">
              S/ {tick}
            </span>
          ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div
            role="img"
            aria-label={describeChart(foodPhrase, year, currentMonth, varieties)}
            className="relative h-56 border-b border-border"
          >
            <div aria-hidden="true" className="absolute inset-0 flex flex-col justify-between">
              {scaleTicks.map((tick) => (
                <span key={tick} className="border-t border-border/60" />
              ))}
            </div>
            <svg
              aria-hidden="true"
              viewBox={`0 0 ${months.length * MONTH_WIDTH} ${PLOT_HEIGHT}`}
              preserveAspectRatio="none"
              className="absolute inset-0 size-full overflow-visible"
            >
              {varieties.map((variety) => (
                <PriceLine
                  key={variety.name}
                  monthlyAverages={variety.monthlyAverages}
                  toY={(price) => (toTopPercentage(price) / 100) * PLOT_HEIGHT}
                  className={colorOf(variety.name).line}
                />
              ))}
            </svg>
            <div className="absolute inset-0 flex">
              {months.map((month, index) => (
                <MonthHoverTarget
                  key={month.month}
                  month={month}
                  label={
                    index === months.length - 1 && partialMonthNote
                      ? `${shortMonthName(month)} (${partialMonthNote})`
                      : shortMonthName(month)
                  }
                  varieties={varieties}
                  monthIndex={index}
                  monthCount={months.length}
                />
              ))}
            </div>
            {endLabels.map((label) => (
              <span
                key={label.name}
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-card",
                  colorOf(label.name).swatch,
                )}
                style={{
                  top: `${label.dotTop}%`,
                  left: `${((months.length - 0.5) / months.length) * 100}%`,
                }}
              />
            ))}
          </div>
          <div aria-hidden="true" className="flex text-xs text-muted-foreground">
            {months.map((month, index) => (
              <span
                key={month.month}
                className={cn(
                  "flex min-w-0 flex-1 basis-0 justify-center whitespace-nowrap",
                  (months.length - 1 - index) % NARROW_MONTH_LABEL_STEP !== 0 &&
                    "@max-lg:invisible",
                )}
              >
                {shortMonthName(month)}
              </span>
            ))}
          </div>
        </div>
        <div aria-hidden="true" className="relative h-56 w-24 shrink-0">
          {endLabels.map((label) => (
            <span
              key={label.name}
              className="absolute left-0 -translate-y-1/2 text-xs font-semibold whitespace-nowrap text-foreground tabular-nums"
              style={{ top: `${label.labelTop}%` }}
            >
              {hasSeveralLines ? `${label.name} ` : null}S/ {formatDecimal(label.price, 2)}
            </span>
          ))}
        </div>
      </div>
      {highestPeak ? (
        <p className="text-sm">
          {describePeakSubject(highestPeak.name)} llegó a S/{" "}
          {formatDecimal(highestPeak.pricePerKilogram, 2)} el {formatShortDate(highestPeak.date)},
          su precio diario más alto del año.
        </p>
      ) : null}
      {children}
      <MonthlyAverageTable
        foodPhrase={foodPhrase}
        months={months}
        varieties={varieties}
        partialMonthNote={partialMonthNote}
      />
      <div className="flex flex-col gap-0.5">
        <SourceTag
          source={provenance.source}
          dateLabel={formatShortDate(provenance.observedAt)}
          kind={provenance.kind}
        />
        <p className="text-xs text-muted-foreground">
          Promedio de la serie diaria del {formatShortDate(firstDay)} al {formatShortDate(lastDay)}.
        </p>
      </div>
    </section>
  );
}

type PriceLineProps = {
  monthlyAverages: readonly (number | null)[];
  toY: (price: number) => number;
  className: string;
};

function PriceLine({ monthlyAverages, toY, className }: PriceLineProps) {
  return (
    <g className={cn("fill-none", className)}>
      {splitIntoSegments(monthlyAverages).map((segment) => (
        <polyline
          key={segment[0].index}
          points={segment
            .map(({ index, price }) => `${index * MONTH_WIDTH + MONTH_WIDTH / 2},${toY(price)}`)
            .join(" ")}
          vectorEffect="non-scaling-stroke"
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      ))}
    </g>
  );
}

type MonthHoverTargetProps = {
  month: Month;
  label: string;
  varieties: readonly LimaWholesaleVarietyPrices[];
  monthIndex: number;
  monthCount: number;
};

function MonthHoverTarget({ label, varieties, monthIndex, monthCount }: MonthHoverTargetProps) {
  return (
    <div className="group relative h-full flex-1 hover:bg-muted/40">
      <span
        className={cn(
          "pointer-events-none absolute bottom-full z-10 mb-1 hidden rounded-md border border-border bg-popover px-2 py-1 text-xs whitespace-nowrap text-popover-foreground shadow-sm group-hover:block",
          monthIndex < 2 && "left-0",
          monthIndex >= monthCount - 2 && "right-0",
          monthIndex >= 2 && monthIndex < monthCount - 2 && "left-1/2 -translate-x-1/2",
        )}
      >
        {label}:{" "}
        {varieties
          .map(
            (variety) =>
              `${variety.name.toLocaleLowerCase("es")} ${formatPriceOrMissing(variety.monthlyAverages[monthIndex])}`,
          )
          .join(" · ")}
      </span>
    </div>
  );
}

type MonthlyAverageTableProps = {
  foodPhrase: string;
  months: readonly Month[];
  varieties: readonly LimaWholesaleVarietyPrices[];
  partialMonthNote: string | null;
};

function MonthlyAverageTable({
  foodPhrase,
  months,
  varieties,
  partialMonthNote,
}: MonthlyAverageTableProps) {
  return (
    <details className="text-sm">
      <summary className="w-fit cursor-pointer rounded-sm text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
        Ver los datos en tabla
      </summary>
      <div className="mt-3 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-left tabular-nums">
          <caption className="sr-only">
            Precio mayorista promedio {foodPhrase} en Lima por mes, en soles por kg
          </caption>
          <thead className="bg-muted">
            <tr>
              <th scope="col" className="px-3 py-2 font-medium">
                Mes
              </th>
              {varieties.map((variety) => (
                <th key={variety.name} scope="col" className="px-3 py-2 text-right font-medium">
                  {variety.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {months.map((month, index) => (
              <tr key={month.month} className="border-t border-border">
                <th scope="row" className="px-3 py-1.5 font-normal">
                  {formatMonthName(month.month)}
                  {index === months.length - 1 && partialMonthNote
                    ? ` (${partialMonthNote})`
                    : null}
                </th>
                {varieties.map((variety) => (
                  <td key={variety.name} className="px-3 py-1.5 text-right">
                    {formatPriceOrMissing(variety.monthlyAverages[index])}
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

function numbersOf(values: readonly (number | null)[]): number[] {
  return values.filter((value): value is number => value !== null);
}

function shortMonthName({ month }: Month): string {
  return formatMonthName(month).slice(0, 3);
}

function formatPriceOrMissing(price: number | null | undefined): string {
  return price === null || price === undefined ? "Sin dato" : `S/ ${formatDecimal(price, 2)}`;
}

function describePartialMonth(lastDay: LimaWholesalePrices["lastDay"]): string | null {
  const daysInMonth = new Date(Date.UTC(lastDay.year, lastDay.month, 0)).getUTCDate();
  return lastDay.day < daysInMonth ? `del 1 al ${lastDay.day}` : null;
}

function describeChart(
  foodPhrase: string,
  year: number,
  currentMonth: Month | undefined,
  varieties: readonly LimaWholesaleVarietyPrices[],
): string {
  const summary = `Precio mayorista promedio ${foodPhrase} en Lima por mes, ${year}.`;
  const latest = varieties.flatMap((variety) => {
    const latestAverage = variety.monthlyAverages.at(-1);
    return latestAverage === null || latestAverage === undefined
      ? []
      : [`${variety.name.toLocaleLowerCase("es")} S/ ${formatDecimal(latestAverage, 2)}`];
  });
  if (!currentMonth || latest.length === 0) {
    return summary;
  }
  const listed =
    latest.length === 1 ? latest[0] : `${latest.slice(0, -1).join(", ")} y ${latest.at(-1)}`;
  return `${summary} ${formatMonthName(currentMonth.month)}: ${listed}.`;
}

function findHighestPeak(varieties: readonly LimaWholesaleVarietyPrices[]) {
  return varieties.reduce<
    (NonNullable<LimaWholesaleVarietyPrices["highestPrice"]> & { name: string }) | null
  >((highest, variety) => {
    if (!variety.highestPrice) {
      return highest;
    }
    return highest === null || variety.highestPrice.pricePerKilogram > highest.pricePerKilogram
      ? { ...variety.highestPrice, name: variety.name }
      : highest;
  }, null);
}

function splitIntoSegments(monthlyAverages: readonly (number | null)[]) {
  const segments: { index: number; price: number }[][] = [];
  let current: { index: number; price: number }[] = [];
  monthlyAverages.forEach((price, index) => {
    if (price === null) {
      if (current.length > 0) segments.push(current);
      current = [];
      return;
    }
    current.push({ index, price });
  });
  if (current.length > 0) segments.push(current);
  return segments;
}

type EndLabel = Readonly<{ name: string; price: number; top: number }>;

function spreadEndLabels(labels: readonly EndLabel[]) {
  const byTop = [...labels].sort((first, second) => first.top - second.top);
  const labelTops: number[] = [];
  byTop.forEach((label, index) => {
    const previousTop = labelTops[index - 1];
    labelTops.push(
      previousTop === undefined
        ? label.top
        : Math.max(label.top, previousTop + END_LABEL_MINIMUM_GAP_PERCENTAGE),
    );
  });
  const overflow = Math.max(0, (labelTops.at(-1) ?? 0) - 100);
  return byTop.map((label, index) => ({
    name: label.name,
    price: label.price,
    dotTop: label.top,
    labelTop: labelTops[index] - overflow,
  }));
}
