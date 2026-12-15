import { Form } from "react-router";

import { Button } from "~/shared/ui/atoms/button";
import { FilterSelect } from "~/shared/ui/molecules/FilterSelect";

import {
  type DashboardFilters,
  RAIN_PERIOD_SEARCH_VALUES,
  type RainPeriod,
} from "../../../application/read-dashboard-filters";
import { REGION_TILES } from "../../region-tile-layout";

const RAIN_PERIOD_LABELS: Readonly<Record<RainPeriod, string>> = {
  today: "Hoy (pronóstico)",
  "next-7-days": "Próximos 7 días (pronóstico)",
  "last-30-days": "Últimos 30 días (estimación)",
};

const RAIN_PERIODS: readonly RainPeriod[] = ["today", "next-7-days", "last-30-days"];

const DEPARTMENTS_BY_NAME = [...REGION_TILES].sort((first, second) =>
  first.name.localeCompare(second.name, "es"),
);

export function DashboardFilterForm({ filters }: { filters: DashboardFilters }) {
  return (
    <Form method="get" role="search" aria-label="Filtrar el panel" className="flex flex-col gap-2">
      <div className="flex flex-wrap items-end gap-3">
        <FilterSelect label="Región" name="region" defaultValue={filters.departmentCode ?? ""}>
          <option value="">Todo el Perú</option>
          {DEPARTMENTS_BY_NAME.map((department) => (
            <option key={department.departmentCode} value={department.departmentCode}>
              {department.name}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect
          label="Fecha"
          name="fecha"
          defaultValue={RAIN_PERIOD_SEARCH_VALUES[filters.rainPeriod]}
        >
          {RAIN_PERIODS.map((period) => (
            <option key={period} value={RAIN_PERIOD_SEARCH_VALUES[period]}>
              {RAIN_PERIOD_LABELS[period]}
            </option>
          ))}
        </FilterSelect>
        <Button type="submit" size="lg">
          Aplicar
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        «Fecha» cambia la lluvia del mapa y del resumen. Los demás bloques indican su propio
        periodo.
      </p>
    </Form>
  );
}
