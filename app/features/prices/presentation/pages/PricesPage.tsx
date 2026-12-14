import { UnavailableDataNotice } from "~/shared/ui/molecules/UnavailableDataNotice";

import type { PricesScreen } from "../../application/use-cases/get-prices-screen";
import { MARKET_LEVEL_SEARCH_VALUES } from "../components/market-level-search-values";
import { PriceFilterForm } from "../components/molecules/PriceFilterForm";
import { LargestPriceRises } from "../components/organisms/LargestPriceRises";
import { RegionalPriceTable } from "../components/organisms/RegionalPriceTable";

type PricesPageProps = {
  pricesScreen: PricesScreen;
};

export function PricesPage({ pricesScreen }: PricesPageProps) {
  const { region, regions, foods, filters, regionalPrices } = pricesScreen;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex max-w-3xl flex-col gap-2">
          <h1 className="text-3xl font-semibold tracking-tight">Precios de alimentos</h1>
          <p className="text-muted-foreground">
            Precio promedio por kilo de papa, arroz, limón, cebolla, tomate y plátano en los
            mercados de cada región, según MIDAGRI.
          </p>
        </div>
        <PriceFilterForm
          regions={regions}
          foods={foods}
          selectedRegionCode={region.code}
          selectedFoodCode={filters.food?.productCode ?? null}
          selectedMarketLevel={filters.marketLevel}
        />
      </div>
      {regionalPrices.status === "available" ? (
        <>
          {regionalPrices.largestRises.length > 0 ? (
            <LargestPriceRises
              largestRises={regionalPrices.largestRises}
              months={regionalPrices.data.months}
              provenance={regionalPrices.data.provenance}
            />
          ) : null}
          <RegionalPriceTable
            regionalPrices={regionalPrices.data}
            marketLevelFilter={filters.marketLevel}
            downloadHref={`/precios.csv?${pricesSearchParams(pricesScreen)}`}
          />
        </>
      ) : (
        <UnavailableDataNotice
          title={`Precios en ${region.name}`}
          message="No pudimos obtener los precios de SISAP. Vuelve a intentarlo en unos minutos."
        />
      )}
    </div>
  );
}

function pricesSearchParams({ region, filters }: PricesScreen): URLSearchParams {
  const searchParams = new URLSearchParams({ region: region.code });
  if (filters.food) {
    searchParams.set("alimento", filters.food.productCode);
  }
  if (filters.marketLevel) {
    searchParams.set("precio", MARKET_LEVEL_SEARCH_VALUES[filters.marketLevel]);
  }
  return searchParams;
}
