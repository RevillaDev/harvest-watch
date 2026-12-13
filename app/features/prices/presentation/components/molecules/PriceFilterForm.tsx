import { useId } from "react";
import { Form } from "react-router";

import { Button } from "~/shared/ui/atoms/button";

import type { PriceFilters } from "../../../application/use-cases/get-prices-screen";
import { MARKET_LEVEL_SEARCH_VALUES } from "../market-level-search-values";

type MarketLevel = NonNullable<PriceFilters["marketLevel"]>;

type RegionOption = Readonly<{ code: string; name: string }>;
type FoodOption = Readonly<{ productCode: string; name: string }>;

const SELECT_CLASS_NAME =
  "h-9 rounded-lg border border-input bg-background px-2.5 text-sm text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none dark:bg-input/30";

type PriceFilterFormProps = {
  regions: readonly RegionOption[];
  foods: readonly FoodOption[];
  selectedRegionCode: string;
  selectedFoodCode: string | null;
  selectedMarketLevel: MarketLevel | null;
};

export function PriceFilterForm({
  regions,
  foods,
  selectedRegionCode,
  selectedFoodCode,
  selectedMarketLevel,
}: PriceFilterFormProps) {
  return (
    <Form
      method="get"
      role="search"
      aria-label="Filtrar precios"
      className="flex flex-wrap items-end gap-3"
    >
      <FilterSelect label="Región" name="region" defaultValue={selectedRegionCode}>
        {regions.map((region) => (
          <option key={region.code} value={region.code}>
            {region.name}
          </option>
        ))}
      </FilterSelect>
      <FilterSelect label="Alimento" name="alimento" defaultValue={selectedFoodCode ?? ""}>
        <option value="">Todos</option>
        {foods.map((food) => (
          <option key={food.productCode} value={food.productCode}>
            {food.name}
          </option>
        ))}
      </FilterSelect>
      <FilterSelect
        label="Precio"
        name="precio"
        defaultValue={selectedMarketLevel ? MARKET_LEVEL_SEARCH_VALUES[selectedMarketLevel] : ""}
      >
        <option value="">Mayorista y minorista</option>
        <option value={MARKET_LEVEL_SEARCH_VALUES.wholesale}>Mayorista</option>
        <option value={MARKET_LEVEL_SEARCH_VALUES.retail}>Minorista</option>
      </FilterSelect>
      <Button type="submit" size="lg">
        Ver precios
      </Button>
    </Form>
  );
}

function FilterSelect({
  label,
  name,
  defaultValue,
  children,
}: {
  label: string;
  name: string;
  defaultValue: string;
  children: React.ReactNode;
}) {
  const selectId = useId();

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={selectId} className="text-sm font-medium">
        {label}
      </label>
      <select
        key={defaultValue}
        id={selectId}
        name={name}
        defaultValue={defaultValue}
        className={SELECT_CLASS_NAME}
      >
        {children}
      </select>
    </div>
  );
}
