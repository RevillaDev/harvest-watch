import { useId } from "react";

import { formatMonthName } from "~/shared/lib/format-date";
import { formatGroupedDecimal } from "~/shared/lib/format-decimal";
import { SourceTag } from "~/shared/ui/molecules/SourceTag";

import type { AffectedZones } from "../../../application/use-cases/get-affected-zones";

type EmergenciesOverTimeProps = {
  affectedZones: AffectedZones;
  periodLabel: string;
};

export function EmergenciesOverTime({ affectedZones, periodLabel }: EmergenciesOverTimeProps) {
  const headingId = useId();
  const { timeline, mainHazards, provenance } = affectedZones;
  const timelineBars = barsOf(timeline);
  const timelineUnitName = timeline.unit === "month" ? "mes" : "año";
  const busiestPoint = Math.max(...timelineBars.map(({ value }) => value));
  const mostCommonHazard = Math.max(...mainHazards.map(({ emergencies }) => emergencies));

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-5 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs"
    >
      <h2 id={headingId} className="text-base font-semibold">
        Emergencias por {timelineUnitName} y por peligro
      </h2>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-medium">Por {timelineUnitName}</h3>
          <ul aria-label={`Emergencias por ${timelineUnitName}`} className="flex flex-col gap-2">
            {timelineBars.map(({ key, label, value }) => (
              <BarItem key={key} label={label} value={value} largestValue={busiestPoint} />
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-medium">Principales peligros</h3>
          <ul aria-label="Principales peligros" className="flex flex-col gap-2">
            {mainHazards.map(({ hazard, emergencies }) => (
              <BarItem
                key={hazard}
                label={hazard}
                value={emergencies}
                largestValue={mostCommonHazard}
              />
            ))}
          </ul>
        </div>
      </div>
      <SourceTag source={provenance.source} dateLabel={periodLabel} kind={provenance.kind} />
    </section>
  );
}

function BarItem({
  label,
  value,
  largestValue,
}: {
  label: string;
  value: number;
  largestValue: number;
}) {
  const barWidthPercent = largestValue > 0 ? (value / largestValue) * 100 : 0;

  return (
    <li className="grid grid-cols-[1fr_3.5rem] items-center gap-x-3 gap-y-1 text-sm sm:grid-cols-[minmax(6rem,12rem)_1fr_3.5rem]">
      <span className="col-span-2 leading-snug sm:col-span-1">{label}</span>
      <span aria-hidden="true" className="h-3 rounded-full bg-muted">
        <span
          className="block h-full rounded-full bg-chart-1"
          style={{ width: `${barWidthPercent}%` }}
        />
      </span>
      <span className="text-right font-medium tabular-nums">{formatGroupedDecimal(value, 0)}</span>
    </li>
  );
}

function barsOf(timeline: AffectedZones["timeline"]) {
  if (timeline.unit === "month") {
    return timeline.points.map(({ month, emergencies }) => ({
      key: `${month.year}-${month.month}`,
      label: formatMonthName(month.month),
      value: emergencies,
    }));
  }
  return timeline.points.map(({ year, emergencies }) => ({
    key: String(year),
    label: String(year),
    value: emergencies,
  }));
}
