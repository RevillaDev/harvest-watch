import { formatMonthName } from "~/shared/lib/format-date";
import { formatDecimal } from "~/shared/lib/format-decimal";
import { PageHeading } from "~/shared/ui/molecules/PageHeading";
import { UnavailableDataNotice } from "~/shared/ui/molecules/UnavailableDataNotice";

import type { FishPricesBlock } from "../../application/use-cases/get-fish-prices";
import type { PricesScreen } from "../../application/use-cases/get-prices-screen";
import { MARKET_LEVEL_SEARCH_VALUES } from "../components/market-level-search-values";
import { PriceFilterForm } from "../components/molecules/PriceFilterForm";
import { FishPriceTable } from "../components/organisms/FishPriceTable";
import { LargestPriceRises } from "../components/organisms/LargestPriceRises";
import { RegionalPriceTable } from "../components/organisms/RegionalPriceTable";

const FIXED_TITLE = "Precios de alimentos";

function describeLargestRise({ region, regionalPrices }: PricesScreen): string {
  if (regionalPrices.status !== "available") {
    return FIXED_TITLE;
  }
  const largestRise = regionalPrices.largestRises.reduce<
    (typeof regionalPrices.largestRises)[number] | null
  >(
    (largest, rise) =>
      largest === null || rise.variationPercentage > largest.variationPercentage ? rise : largest,
    null,
  );
  const previousMonth = regionalPrices.data.months.at(-2);
  if (!largestRise || largestRise.variationPercentage <= 0 || !previousMonth) {
    return FIXED_TITLE;
  }
  const previousMonthName = formatMonthName(previousMonth.month).toLocaleLowerCase("es");
  return `${largestRise.foodName} sube ${formatDecimal(largestRise.variationPercentage, 1)} % en ${region.name} frente a ${previousMonthName}`;
}

type PricesPageProps = {
  pricesScreen: PricesScreen;
  fishPrices: FishPricesBlock;
};

export function PricesPage({ pricesScreen, fishPrices }: PricesPageProps) {
  const { region, regions, foods, filters, regionalPrices } = pricesScreen;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageHeading
          eyebrow="Precios de alimentos · mayoristas y minoristas"
          title={describeLargestRise(pricesScreen)}
        >
          <p>
            Precio promedio por kilo de papa, arroz, limón, cebolla, tomate y plátano en los
            mercados de cada región, según MIDAGRI.
          </p>
        </PageHeading>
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
      <FishPriceTable fishPrices={fishPrices} />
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
