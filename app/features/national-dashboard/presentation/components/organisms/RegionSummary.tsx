import { ArrowRight, MapPin } from "lucide-react";
import { Link } from "react-router";

import type {
  DepartmentEmergenciesBlock,
  DepartmentEmergencySummary,
} from "~/features/emergencies";
import type {
  DepartmentForecastBlock,
  DepartmentForecastSummary,
  DepartmentRainfallBlock,
  DepartmentRainfallSummary,
} from "~/features/weather";
import { formatShortDate } from "~/shared/lib/format-date";
import { formatDecimal, formatGroupedDecimal } from "~/shared/lib/format-decimal";
import { SourceTag } from "~/shared/ui/molecules/SourceTag";

import type { RainPeriod } from "../../../application/read-dashboard-filters";
import type { RegionTile } from "../../region-tile-layout";
import { formatDayRange } from "../format-day-range";

const NO_DATA = "Sin dato";

type RegionSummaryProps = {
  tile: RegionTile;
  forecast: DepartmentForecastBlock;
  departmentForecast: DepartmentForecastSummary | undefined;
  rainPeriod: RainPeriod;
  rainfall: DepartmentRainfallBlock;
  departmentRainfall: DepartmentRainfallSummary | undefined;
  emergencies: DepartmentEmergenciesBlock;
  departmentEmergencies: DepartmentEmergencySummary | undefined;
};

export function RegionSummary({
  tile,
  forecast,
  departmentForecast,
  rainPeriod,
  rainfall,
  departmentRainfall,
  emergencies,
  departmentEmergencies,
}: RegionSummaryProps) {
  const isRecentRain = rainPeriod === "last-30-days";
  const today = departmentForecast?.days[0];
  const damage = departmentEmergencies?.damage;
  const hasEmergencies = emergencies.status === "available";
  const emergencyCountLabel = hasEmergencies
    ? `Emergencias en ${emergencies.data.period.until.year}`
    : "Emergencias";

  return (
    <section
      aria-label={`Resumen de ${tile.name}`}
      className="flex min-w-0 flex-[1_1_18rem] flex-col gap-3.5 rounded-xl border border-border bg-background p-4.5"
    >
      <div className="flex items-center gap-2">
        <MapPin aria-hidden="true" className="size-4.5 shrink-0" />
        <h3 className="text-xl font-semibold">{tile.name}</h3>
      </div>
      <dl className="grid grid-cols-2 gap-3">
        <SummaryFigure label="Lluvia hoy">
          {formatMillimeters(today?.precipitationMillimeters ?? null)}
        </SummaryFigure>
        {isRecentRain ? (
          <SummaryFigure label="Lluvia 30 días">
            {formatMillimeters(departmentRainfall?.rainfallMillimeters ?? null)}
          </SummaryFigure>
        ) : (
          <SummaryFigure label="Lluvia 7 días (pronóstico)">
            {formatMillimeters(departmentForecast?.totalPrecipitationMillimeters ?? null)}
          </SummaryFigure>
        )}
        <SummaryFigure label="Temperatura hoy">
          {today &&
          today.minimumTemperatureCelsius !== null &&
          today.maximumTemperatureCelsius !== null
            ? `${formatDecimal(today.minimumTemperatureCelsius, 0)}–${formatDecimal(today.maximumTemperatureCelsius, 0)} °C`
            : NO_DATA}
        </SummaryFigure>
        <SummaryFigure label={emergencyCountLabel}>
          {hasEmergencies ? formatGroupedDecimal(damage?.emergencies ?? 0, 0) : NO_DATA}
        </SummaryFigure>
        <SummaryFigure label="Personas afectadas">
          {hasEmergencies ? formatGroupedDecimal(damage?.affectedPeople ?? 0, 0) : NO_DATA}
        </SummaryFigure>
        <SummaryFigure label="Cultivos dañados">
          {hasEmergencies
            ? `${formatGroupedDecimal(damage?.cropHectaresDamaged ?? 0, 0)} ha`
            : NO_DATA}
        </SummaryFigure>
      </dl>
      <div className="flex flex-col gap-1">
        {forecast.status === "available" ? (
          <SourceTag
            source={`${forecast.data.provenance.source}, ciudad de ${departmentForecast?.capitalName ?? tile.name}`}
            dateLabel={formatShortDate(forecast.data.provenance.observedAt)}
            kind={forecast.data.provenance.kind}
          />
        ) : null}
        {isRecentRain && rainfall.status === "available" ? (
          <>
            <p className="text-xs text-muted-foreground">
              Lluvia {formatDayRange(rainfall.data.window.from, rainfall.data.window.until)},
              estimada en la ciudad de {departmentRainfall?.capitalName ?? tile.name}.
            </p>
            <SourceTag
              source={rainfall.data.provenance.source}
              dateLabel={formatShortDate(rainfall.data.provenance.observedAt)}
              kind={rainfall.data.provenance.kind}
            />
          </>
        ) : null}
        {hasEmergencies ? (
          <>
            <p className="text-xs text-muted-foreground">
              Emergencias del {formatShortDate(emergencies.data.period.from)} al{" "}
              {formatShortDate(emergencies.data.period.until)}.
            </p>
            <SourceTag
              source={emergencies.data.provenance.source}
              dateLabel={formatShortDate(emergencies.data.provenance.observedAt)}
              kind={emergencies.data.provenance.kind}
            />
          </>
        ) : null}
      </div>
      <Link
        to={`/ficha-regional?region=${tile.departmentCode}`}
        className="mt-auto inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
      >
        Ver ficha completa de {tile.name}
        <ArrowRight aria-hidden="true" className="size-4" />
      </Link>
    </section>
  );
}

function SummaryFigure({ label, children }: { label: string; children: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-lg font-semibold tabular-nums">{children}</dd>
    </div>
  );
}

function formatMillimeters(millimeters: number | null): string {
  return millimeters === null ? NO_DATA : `${formatDecimal(millimeters, 1)} mm`;
}
