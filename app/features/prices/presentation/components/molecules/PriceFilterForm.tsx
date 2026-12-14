import { Form } from "react-router";

import { Button } from "~/shared/ui/atoms/button";
import { FilterSelect } from "~/shared/ui/molecules/FilterSelect";

import type { PriceFilters } from "../../../application/use-cases/get-prices-screen";
import { ALL_REGIONS_SEARCH_VALUE } from "../all-regions-search-value";
import { MARKET_LEVEL_SEARCH_VALUES } from "../market-level-search-values";

type MarketLevel = NonNullable<PriceFilters["marketLevel"]>;

type RegionOption = Readonly<{ code: string; name: string }>;
type FoodOption = Readonly<{ productCode: string; name: string }>;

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
        <option value={ALL_REGIONS_SEARCH_VALUE}>Todas</option>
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
