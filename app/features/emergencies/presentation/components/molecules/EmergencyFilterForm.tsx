import { Form } from "react-router";

import { Button } from "~/shared/ui/atoms/button";
import { FilterSelect } from "~/shared/ui/molecules/FilterSelect";

import type { AffectedZones } from "../../../application/use-cases/get-affected-zones";

type EmergencyFilterFormProps = {
  periods: AffectedZones["periods"];
  hazardTypes: AffectedZones["hazardTypes"];
  regions: AffectedZones["regions"];
  filters: AffectedZones["filters"];
};

export function EmergencyFilterForm({
  periods,
  hazardTypes,
  regions,
  filters,
}: EmergencyFilterFormProps) {
  return (
    <Form
      method="get"
      role="search"
      aria-label="Filtrar emergencias"
      className="flex flex-wrap items-end gap-3"
    >
      <FilterSelect label="Periodo" name="periodo" defaultValue={filters.period.code}>
        {periods.map((period) => (
          <option key={period.code} value={period.code}>
            {period.label}
          </option>
        ))}
      </FilterSelect>
      <FilterSelect
        label="Tipo de peligro"
        name="peligro"
        defaultValue={filters.hazardType?.code ?? ""}
      >
        <option value="">Todos</option>
        {hazardTypes.map((hazardType) => (
          <option key={hazardType.code} value={hazardType.code}>
            {hazardType.label}
          </option>
        ))}
      </FilterSelect>
      <FilterSelect
        label="Ver distritos de"
        name="region"
        defaultValue={filters.region?.code ?? ""}
      >
        <option value="">Ninguna región</option>
        {regions.map((region) => (
          <option key={region.code} value={region.code}>
            {region.name}
          </option>
        ))}
      </FilterSelect>
      <Button type="submit" size="lg">
        Ver emergencias
      </Button>
    </Form>
  );
}
