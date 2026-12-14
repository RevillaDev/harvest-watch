import { useId } from "react";

import { formatShortDate } from "~/shared/lib/format-date";
import { formatSignedDecimal } from "~/shared/lib/format-decimal";
import { SourceTag } from "~/shared/ui/molecules/SourceTag";

import type { StrongestElNinoEvents } from "../../../application/use-cases/get-strongest-el-nino-events";
import { SHORT_MONTH_NAMES } from "../short-month-names";

type ElNinoEvent = StrongestElNinoEvents["events"][number];
type OniSeason = ElNinoEvent["peakSeason"];
type MonthOfYear = Readonly<{ year: number; month: number }>;

const MIDDLE_MONTH_OF_SEASON: Record<OniSeason["season"], number> = {
  DJF: 1,
  JFM: 2,
  FMA: 3,
  MAM: 4,
  AMJ: 5,
  MJJ: 6,
  JJA: 7,
  JAS: 8,
  ASO: 9,
  SON: 10,
  OND: 11,
  NDJ: 12,
};

type ElNinoPeakBarsProps = {
  strongestEvents: StrongestElNinoEvents;
};

export function ElNinoPeakBars({ strongestEvents }: ElNinoPeakBarsProps) {
  const headingId = useId();
  const { events, provenance } = strongestEvents;
  const highestPeak = Math.max(...events.map((event) => event.peakSeason.anomalyCelsius));

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs"
    >
      <div className="flex flex-col gap-1">
        <h2 id={headingId} className="text-base font-semibold">
          Picos de El Niño según el ONI
        </h2>
        <p className="text-sm text-muted-foreground">
          ONI: promedio de 3 meses de la anomalía en Niño 3.4. Hay El Niño cuando llega a +0,5 °C
          durante 5 periodos seguidos.
        </p>
      </div>
      <ul aria-label="Eventos de El Niño" className="flex flex-col gap-4">
        {events.map((event) => (
          <ElNinoPeakBar
            key={`${event.firstSeason.season}-${event.firstSeason.year}`}
            event={event}
            highestPeak={highestPeak}
          />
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

function ElNinoPeakBar({ event, highestPeak }: { event: ElNinoEvent; highestPeak: number }) {
  const start = firstMonthOf(event.firstSeason);
  const end = lastMonthOf(event.lastSeason);
  const peakCelsius = event.peakSeason.anomalyCelsius;
  const barWidthPercent = highestPeak > 0 ? (peakCelsius / highestPeak) * 100 : 0;

  return (
    <li className="flex flex-col gap-1.5">
      <div className="flex items-center gap-2">
        <h3 className="text-sm font-semibold tabular-nums">{formatYearSpan(start, end)}</h3>
        {event.isOngoing ? (
          <span className="rounded-full border border-border px-2 py-0.5 text-xs font-medium">
            En curso
          </span>
        ) : null}
      </div>
      <div className="flex items-center gap-3">
        <div className="h-3 flex-1 rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-chart-1"
            style={{ width: `${barWidthPercent}%` }}
          />
        </div>
        <span className="w-16 text-right text-sm font-medium tabular-nums">
          {formatSignedDecimal(peakCelsius, 1)} °C
        </span>
      </div>
      <p className="flex flex-wrap gap-x-4 text-xs text-muted-foreground">
        <span>
          {event.isOngoing ? "Pico hasta ahora" : "Pico"}:{" "}
          {formatMonthRange(firstMonthOf(event.peakSeason), lastMonthOf(event.peakSeason))}
        </span>
        <span>
          {event.isOngoing
            ? `Desde ${formatMonth(start)}`
            : `Duración: ${formatMonthRange(start, end)}`}
        </span>
      </p>
    </li>
  );
}

// An ONI season is labelled with the year of its middle month: DJF 1983 runs from December 1982
// to February 1983.
function monthOfSeason({ season, year }: OniSeason, offsetFromMiddle: number): MonthOfYear {
  const monthIndex = MIDDLE_MONTH_OF_SEASON[season] - 1 + offsetFromMiddle;
  const yearOffset = Math.floor(monthIndex / 12);
  return { year: year + yearOffset, month: monthIndex - yearOffset * 12 + 1 };
}

function firstMonthOf(season: OniSeason): MonthOfYear {
  return monthOfSeason(season, -1);
}

function lastMonthOf(season: OniSeason): MonthOfYear {
  return monthOfSeason(season, 1);
}

function formatMonth({ year, month }: MonthOfYear): string {
  return `${SHORT_MONTH_NAMES[month - 1]} ${year}`;
}

function formatMonthRange(start: MonthOfYear, end: MonthOfYear): string {
  const startLabel =
    start.year === end.year ? SHORT_MONTH_NAMES[start.month - 1] : formatMonth(start);
  return `${startLabel} – ${formatMonth(end)}`;
}

function formatYearSpan(start: MonthOfYear, end: MonthOfYear): string {
  if (start.year === end.year) {
    return String(start.year);
  }
  return `${start.year}-${String(end.year).slice(-2)}`;
}
