import { Tabs } from "@base-ui/react/tabs";
import { useId, useState } from "react";

import type {
  DepartmentEmergenciesBlock,
  DepartmentEmergencySummary,
} from "~/features/emergencies";
import type {
  DepartmentForecastBlock,
  DepartmentForecastSummary,
  DepartmentRainfallBlock,
} from "~/features/weather";
import { formatShortDate } from "~/shared/lib/format-date";
import { formatDecimal, formatGroupedDecimal } from "~/shared/lib/format-decimal";
import { cn } from "~/shared/lib/utils";
import { SourceTag } from "~/shared/ui/molecules/SourceTag";
import { UnavailableDataNotice } from "~/shared/ui/molecules/UnavailableDataNotice";

import type { RainPeriod } from "../../../application/read-dashboard-filters";
import { REGION_TILES, type RegionTile } from "../../region-tile-layout";
import { RegionSummary } from "./RegionSummary";

type MapLayer = "rain" | "damage";

type RegionTileMapProps = {
  forecast: DepartmentForecastBlock;
  emergencies: DepartmentEmergenciesBlock;
  rainfall: DepartmentRainfallBlock;
  rainPeriod: RainPeriod;
  focusedDepartmentCode: string | null;
};

type TileReading = Readonly<{ value: number | null; description: string }>;

const SCALE_STEP_CLASS_NAMES = [
  "bg-scale-1 text-on-scale-1",
  "bg-scale-2 text-on-scale-2",
  "bg-scale-3 text-on-scale-3",
  "bg-scale-4 text-on-scale-4",
  "bg-scale-5 text-on-scale-5",
] as const;

const COLUMN_START_CLASS_NAMES = [
  "col-start-1",
  "col-start-2",
  "col-start-3",
  "col-start-4",
  "col-start-5",
  "col-start-6",
] as const;

const ROW_START_CLASS_NAMES = [
  "row-start-1",
  "row-start-2",
  "row-start-3",
  "row-start-4",
  "row-start-5",
  "row-start-6",
  "row-start-7",
  "row-start-8",
  "row-start-9",
] as const;

const RAIN_STEP_LIMITS_IN_MILLIMETERS = [5, 20, 50, 120] as const;
const DAMAGE_STEP_LIMITS_IN_HECTARES = [50, 500, 2000, 5000] as const;

export function RegionTileMap({ forecast, emergencies }: RegionTileMapProps) {
  const headingId = useId();
  const [layer, setLayer] = useState<MapLayer>("rain");
  const [pickedDepartmentCode, setPickedDepartmentCode] = useState<string | null>(null);

  if (forecast.status !== "available" && emergencies.status !== "available") {
    return (
      <UnavailableDataNotice
        title="Mapa por región"
        message="No se pudo descargar el pronóstico ni las emergencias."
      />
    );
  }

  const forecastByDepartment = new Map(
    forecast.status === "available"
      ? forecast.data.departments.map((department) => [department.departmentCode, department])
      : [],
  );
  const damageByDepartment = new Map(
    emergencies.status === "available"
      ? emergencies.data.departments.map((department) => [department.departmentCode, department])
      : [],
  );
  const emergencyYear =
    emergencies.status === "available" ? emergencies.data.period.until.year : null;

  const readRain = (tile: RegionTile): TileReading =>
    readForecastRain(tile, forecastByDepartment.get(tile.departmentCode));
  const readDamage = (tile: RegionTile): TileReading =>
    readCroplandDamage(tile, emergencies, damageByDepartment.get(tile.departmentCode));

  const selectedDepartmentCode =
    pickedDepartmentCode ?? findDepartmentWithLargestValue(readRain, readDamage);
  const selectedTile =
    REGION_TILES.find((tile) => tile.departmentCode === selectedDepartmentCode) ?? REGION_TILES[0];

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs"
    >
      <Tabs.Root
        value={layer}
        onValueChange={(value) => setLayer(value === "damage" ? "damage" : "rain")}
        className="flex flex-col gap-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex max-w-xl flex-col gap-1">
            <h2 id={headingId} className="text-base font-semibold">
              Mapa por región
            </h2>
            <p className="text-sm text-muted-foreground">
              Cartograma: cada casilla es un departamento, ubicado según su posición aproximada.
              Elige una región para ver su resumen.
            </p>
          </div>
          <Tabs.List aria-label="Capa del mapa" className="flex gap-1 rounded-xl bg-muted p-1">
            <LayerTab value="rain">Lluvia 7 días</LayerTab>
            <LayerTab value="damage">
              {emergencyYear === null ? "Cultivos dañados" : `Cultivos dañados ${emergencyYear}`}
            </LayerTab>
          </Tabs.List>
        </div>
        <div className="flex flex-wrap gap-5">
          <div className="flex min-w-0 flex-[1_1_22rem] flex-col gap-3">
            <Tabs.Panel value="rain" className="flex flex-col gap-3">
              <TileGrid
                read={readRain}
                stepLimits={RAIN_STEP_LIMITS_IN_MILLIMETERS}
                unit="mm"
                selectedDepartmentCode={selectedTile.departmentCode}
                onPick={setPickedDepartmentCode}
              />
              <ScaleLegend
                title="Lluvia pronosticada en 7 días (mm):"
                stepLabels={["Menos de 5", "5–20", "20–50", "50–120", "Más de 120"]}
              />
              {forecast.status === "available" ? (
                <SourceTag
                  source={forecast.data.provenance.source}
                  dateLabel={formatShortDate(forecast.data.provenance.observedAt)}
                  kind={forecast.data.provenance.kind}
                />
              ) : (
                <p className="text-xs text-muted-foreground">No se pudo descargar el pronóstico.</p>
              )}
            </Tabs.Panel>
            <Tabs.Panel value="damage" className="flex flex-col gap-3">
              <TileGrid
                read={readDamage}
                stepLimits={DAMAGE_STEP_LIMITS_IN_HECTARES}
                unit="ha"
                selectedDepartmentCode={selectedTile.departmentCode}
                onPick={setPickedDepartmentCode}
              />
              <ScaleLegend
                title="Hectáreas de cultivo destruidas o afectadas (ha):"
                stepLabels={["Menos de 50", "50–500", "500–2 000", "2 000–5 000", "Más de 5 000"]}
              />
              {emergencies.status === "available" ? (
                <SourceTag
                  source={emergencies.data.provenance.source}
                  dateLabel={formatShortDate(emergencies.data.provenance.observedAt)}
                  kind={emergencies.data.provenance.kind}
                />
              ) : (
                <p className="text-xs text-muted-foreground">
                  No se pudieron descargar las emergencias de INDECI.
                </p>
              )}
            </Tabs.Panel>
          </div>
          <RegionSummary
            tile={selectedTile}
            forecast={forecast}
            departmentForecast={forecastByDepartment.get(selectedTile.departmentCode)}
            emergencies={emergencies}
            departmentEmergencies={damageByDepartment.get(selectedTile.departmentCode)}
          />
        </div>
      </Tabs.Root>
      <RegionTable
        forecastByDepartment={forecastByDepartment}
        damageByDepartment={damageByDepartment}
        isForecastAvailable={forecast.status === "available"}
        areEmergenciesAvailable={emergencies.status === "available"}
      />
    </section>
  );
}

function LayerTab({ value, children }: { value: MapLayer; children: string }) {
  return (
    <Tabs.Tab
      value={value}
      className="min-h-10 cursor-pointer rounded-lg px-3.5 text-sm font-semibold text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none data-[active]:bg-background data-[active]:text-foreground data-[active]:shadow-xs"
    >
      {children}
    </Tabs.Tab>
  );
}

type TileGridProps = {
  read: (tile: RegionTile) => TileReading;
  stepLimits: readonly number[];
  unit: string;
  selectedDepartmentCode: string;
  onPick: (departmentCode: string) => void;
};

function TileGrid({ read, stepLimits, unit, selectedDepartmentCode, onPick }: TileGridProps) {
  return (
    <div className="grid max-w-[32.5rem] auto-rows-[4rem] grid-cols-6 gap-1.5">
      {REGION_TILES.map((tile) => {
        const { value, description } = read(tile);
        const isSelected = tile.departmentCode === selectedDepartmentCode;
        return (
          <button
            key={tile.departmentCode}
            type="button"
            aria-label={description}
            aria-pressed={isSelected}
            onClick={() => onPick(tile.departmentCode)}
            className={cn(
              "flex min-w-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-lg border border-border text-xs focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none",
              COLUMN_START_CLASS_NAMES[tile.column - 1],
              ROW_START_CLASS_NAMES[tile.row - 1],
              value === null
                ? "border-dashed bg-muted text-muted-foreground"
                : SCALE_STEP_CLASS_NAMES[findScaleStep(value, stepLimits)],
              isSelected && "border-[3px] border-foreground",
            )}
          >
            <span aria-hidden="true" className="font-semibold tracking-wide">
              {tile.abbreviation}
            </span>
            <span aria-hidden="true" className="tabular-nums">
              {value === null ? "—" : formatGroupedDecimal(value, 0)}
              {value === null ? null : <span className="max-sm:hidden"> {unit}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function ScaleLegend({ title, stepLabels }: { title: string; stepLabels: readonly string[] }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2 text-xs">
      <span className="font-semibold text-muted-foreground">{title}</span>
      {stepLabels.map((label, step) => (
        <span key={label} className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className={cn(
              "h-3 w-4.5 rounded-sm border border-border",
              SCALE_STEP_CLASS_NAMES[step],
            )}
          />
          {label}
        </span>
      ))}
      <span className="inline-flex items-center gap-1.5">
        <span
          aria-hidden="true"
          className="h-3 w-4.5 rounded-sm border border-dashed border-border bg-muted"
        />
        Sin dato (—)
      </span>
    </div>
  );
}

type RegionTableProps = {
  forecastByDepartment: ReadonlyMap<string, DepartmentForecastSummary>;
  damageByDepartment: ReadonlyMap<string, DepartmentEmergencySummary>;
  isForecastAvailable: boolean;
  areEmergenciesAvailable: boolean;
};

function RegionTable({
  forecastByDepartment,
  damageByDepartment,
  isForecastAvailable,
  areEmergenciesAvailable,
}: RegionTableProps) {
  const tilesByName = [...REGION_TILES].sort((first, second) =>
    first.name.localeCompare(second.name, "es"),
  );
  return (
    <details className="text-sm">
      <summary className="w-fit cursor-pointer rounded-sm text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
        Ver los datos en tabla
      </summary>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-md border-collapse">
          <caption className="sr-only">Lluvia pronosticada y emergencias por departamento</caption>
          <thead>
            <tr className="border-b border-border text-muted-foreground">
              <th scope="col" className="px-3 py-1.5 text-left font-medium">
                Departamento
              </th>
              <th scope="col" className="px-3 py-1.5 text-right font-medium">
                Lluvia 7 días (mm)
              </th>
              <th scope="col" className="px-3 py-1.5 text-right font-medium">
                Emergencias
              </th>
              <th scope="col" className="px-3 py-1.5 text-right font-medium">
                Cultivos dañados (ha)
              </th>
            </tr>
          </thead>
          <tbody>
            {tilesByName.map((tile) => {
              const rain = forecastByDepartment.get(
                tile.departmentCode,
              )?.totalPrecipitationMillimeters;
              const damage = damageByDepartment.get(tile.departmentCode)?.damage;
              return (
                <tr key={tile.departmentCode} className="border-b border-border last:border-0">
                  <th scope="row" className="px-3 py-1.5 text-left font-normal">
                    {tile.name}
                  </th>
                  <td className="px-3 py-1.5 text-right tabular-nums">
                    {isForecastAvailable && rain !== undefined && rain !== null
                      ? formatDecimal(rain, 1)
                      : "Sin dato"}
                  </td>
                  <td className="px-3 py-1.5 text-right tabular-nums">
                    {areEmergenciesAvailable
                      ? formatGroupedDecimal(damage?.emergencies ?? 0, 0)
                      : "Sin dato"}
                  </td>
                  <td className="px-3 py-1.5 text-right tabular-nums">
                    {areEmergenciesAvailable
                      ? formatGroupedDecimal(damage?.cropHectaresDamaged ?? 0, 0)
                      : "Sin dato"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </details>
  );
}

function readForecastRain(
  tile: RegionTile,
  departmentForecast: DepartmentForecastSummary | undefined,
): TileReading {
  const value = departmentForecast?.totalPrecipitationMillimeters ?? null;
  return value === null
    ? { value, description: `${tile.name}: sin dato de lluvia pronosticada` }
    : {
        value,
        description: `${tile.name}: ${formatDecimal(value, 0)} mm de lluvia pronosticada en 7 días`,
      };
}

function readCroplandDamage(
  tile: RegionTile,
  emergencies: DepartmentEmergenciesBlock,
  departmentEmergencies: DepartmentEmergencySummary | undefined,
): TileReading {
  if (emergencies.status !== "available") {
    return { value: null, description: `${tile.name}: sin dato de cultivos dañados` };
  }
  const year = emergencies.data.period.until.year;
  if (!departmentEmergencies) {
    return { value: 0, description: `${tile.name}: sin emergencias registradas en ${year}` };
  }
  const hectares = departmentEmergencies.damage.cropHectaresDamaged;
  return {
    value: hectares,
    description: `${tile.name}: ${formatGroupedDecimal(hectares, 0)} hectáreas de cultivo dañadas en ${year}`,
  };
}

function findDepartmentWithLargestValue(
  ...readers: readonly ((tile: RegionTile) => TileReading)[]
): string {
  for (const read of readers) {
    let largest: { departmentCode: string; value: number } | null = null;
    for (const tile of REGION_TILES) {
      const { value } = read(tile);
      if (value !== null && (largest === null || value > largest.value)) {
        largest = { departmentCode: tile.departmentCode, value };
      }
    }
    if (largest) {
      return largest.departmentCode;
    }
  }
  return REGION_TILES[0].departmentCode;
}

function findScaleStep(value: number, stepLimits: readonly number[]): number {
  const step = stepLimits.findIndex((limit) => value < limit);
  return step === -1 ? stepLimits.length : step;
}
