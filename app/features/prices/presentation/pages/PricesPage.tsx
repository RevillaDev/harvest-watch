import { type ReactNode, useId } from "react";
import { Link } from "react-router";

import { formatMonthName } from "~/shared/lib/format-date";
import { formatDecimal } from "~/shared/lib/format-decimal";
import { PageHeading } from "~/shared/ui/molecules/PageHeading";
import { UnavailableDataNotice } from "~/shared/ui/molecules/UnavailableDataNotice";

import type { FishPricesBlock } from "../../application/use-cases/get-fish-prices";
import type { LemonRiseInLimaAndPiuraBlock } from "../../application/use-cases/get-lemon-rise-in-lima-and-piura";
import type { LimaWholesalePricesBlock } from "../../application/use-cases/get-lima-wholesale-prices";
import type { FoodPricesAcrossRegions } from "../../application/use-cases/get-food-prices-across-regions";
import type { PricesPageScreen } from "../../application/use-cases/get-prices-page";
import { ALL_REGIONS_SEARCH_VALUE } from "../components/all-regions-search-value";
import { MARKET_LEVEL_SEARCH_VALUES } from "../components/market-level-search-values";
import { PriceFilterForm } from "../components/molecules/PriceFilterForm";
import { FishPriceTable } from "../components/organisms/FishPriceTable";
import { FoodPricesAcrossRegionsTable } from "../components/organisms/FoodPricesAcrossRegionsTable";
import { LargestPriceRises } from "../components/organisms/LargestPriceRises";
import { LemonRiseNote } from "../components/molecules/LemonRiseNote";
import { LimaWholesalePriceChart } from "../components/organisms/LimaWholesalePriceChart";
import { RegionalPriceTable } from "../components/organisms/RegionalPriceTable";

const FIXED_TITLE = "Precios de alimentos";
const UNAVAILABLE_MESSAGE =
  "No pudimos obtener los precios de SISAP. Vuelve a intentarlo en unos minutos.";

type RegionPricesScreen = Extract<PricesPageScreen, { view: "region" }>;
type AllRegionsPricesScreen = Extract<PricesPageScreen, { view: "all-regions" }>;
type LargestRise = Readonly<{
  foodName: string;
  regionName: string;
  variationPercentage: number;
  previousMonth: FoodPricesAcrossRegions["months"][number] | undefined;
}>;

function findLargestRise(pricesScreen: PricesPageScreen): LargestRise | null {
  if (pricesScreen.view === "all-regions") {
    if (pricesScreen.foodAcrossRegions.status !== "available") {
      return null;
    }
    const { food, rows, months } = pricesScreen.foodAcrossRegions.data;
    const [firstRow] = rows;
    if (!firstRow || firstRow.variationPercentage === null) {
      return null;
    }
    return {
      foodName: food.foodName,
      regionName: firstRow.regionName,
      variationPercentage: firstRow.variationPercentage,
      previousMonth: months.at(-2),
    };
  }

  const { region, regionalPrices } = pricesScreen;
  if (regionalPrices.status !== "available") {
    return null;
  }
  const largestRise = regionalPrices.largestRises.reduce<
    (typeof regionalPrices.largestRises)[number] | null
  >(
    (largest, rise) =>
      largest === null || rise.variationPercentage > largest.variationPercentage ? rise : largest,
    null,
  );
  if (!largestRise) {
    return null;
  }
  return {
    foodName: largestRise.foodName,
    regionName: region.name,
    variationPercentage: largestRise.variationPercentage,
    previousMonth: regionalPrices.data.months.at(-2),
  };
}

function describeLargestRise(pricesScreen: PricesPageScreen): string {
  const largestRise = findLargestRise(pricesScreen);
  if (!largestRise || largestRise.variationPercentage <= 0 || !largestRise.previousMonth) {
    return FIXED_TITLE;
  }
  const previousMonthName = formatMonthName(largestRise.previousMonth.month).toLocaleLowerCase(
    "es",
  );
  return `${largestRise.foodName} sube ${formatDecimal(largestRise.variationPercentage, 1)} % en ${largestRise.regionName} frente a ${previousMonthName}`;
}

type PricesPageProps = {
  pricesScreen: PricesPageScreen;
  fishPrices: FishPricesBlock;
  limaPotatoPrices: LimaWholesalePricesBlock;
  limaLemonPrices: LimaWholesalePricesBlock;
  lemonRise: LemonRiseInLimaAndPiuraBlock;
};

export function PricesPage({
  pricesScreen,
  fishPrices,
  limaPotatoPrices,
  limaLemonPrices,
  lemonRise,
}: PricesPageProps) {
  const limaWholesaleCharts = (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <LimaWholesalePriceChart crop="potato" prices={limaPotatoPrices} />
      <LimaWholesalePriceChart crop="lemon" prices={limaLemonPrices}>
        <LemonRiseNote lemonRise={lemonRise} />
      </LimaWholesalePriceChart>
    </div>
  );
  const { regions, foods, filters } = pricesScreen;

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
          selectedRegionCode={
            pricesScreen.view === "region" ? pricesScreen.region.code : ALL_REGIONS_SEARCH_VALUE
          }
          selectedFoodCode={filters.food?.productCode ?? null}
          selectedMarketLevel={filters.marketLevel}
        />
      </div>
      {pricesScreen.view === "region" ? (
        <RegionPrices pricesScreen={pricesScreen}>{limaWholesaleCharts}</RegionPrices>
      ) : (
        <>
          {limaWholesaleCharts}
          <AllRegionsPrices pricesScreen={pricesScreen} />
        </>
      )}
      <FishPriceTable fishPrices={fishPrices} />
    </div>
  );
}

function RegionPrices({
  pricesScreen,
  children,
}: {
  pricesScreen: RegionPricesScreen;
  children: ReactNode;
}) {
  const { region, filters, regionalPrices } = pricesScreen;
  if (regionalPrices.status === "unavailable") {
    return (
      <>
        {children}
        <UnavailableDataNotice title={`Precios en ${region.name}`} message={UNAVAILABLE_MESSAGE} />
      </>
    );
  }
  return (
    <>
      {regionalPrices.largestRises.length > 0 ? (
        <LargestPriceRises
          largestRises={regionalPrices.largestRises}
          months={regionalPrices.data.months}
          provenance={regionalPrices.data.provenance}
        />
      ) : null}
      {children}
      <RegionalPriceTable
        regionalPrices={regionalPrices.data}
        marketLevelFilter={filters.marketLevel}
        downloadHref={`/precios.csv?${pricesSearchParams(pricesScreen)}`}
      />
    </>
  );
}

function AllRegionsPrices({ pricesScreen }: { pricesScreen: AllRegionsPricesScreen }) {
  const { foods, filters, foodAcrossRegions } = pricesScreen;
  if (foodAcrossRegions.status === "available") {
    return (
      <FoodPricesAcrossRegionsTable
        foodAcrossRegions={foodAcrossRegions.data}
        downloadHref={`/precios.csv?${allRegionsSearchParams(foodAcrossRegions.data.food.productCode, filters.marketLevel)}`}
      />
    );
  }
  if (foodAcrossRegions.status === "unavailable" && filters.food) {
    return (
      <UnavailableDataNotice
        title={`${filters.food.name} en todas las regiones`}
        message={UNAVAILABLE_MESSAGE}
      />
    );
  }
  return <ChooseFoodPrompt foods={foods} marketLevel={filters.marketLevel} />;
}

function ChooseFoodPrompt({
  foods,
  marketLevel,
}: {
  foods: AllRegionsPricesScreen["foods"];
  marketLevel: AllRegionsPricesScreen["filters"]["marketLevel"];
}) {
  const headingId = useId();
  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs"
    >
      <h2 id={headingId} className="text-base font-semibold">
        Todas las regiones
      </h2>
      <p className="text-sm text-muted-foreground">
        Elige un alimento para comparar su precio en las regiones.
      </p>
      <ul className="flex flex-wrap gap-2">
        {foods.map((food) => (
          <li key={food.productCode}>
            <Link
              to={`/precios?${allRegionsSearchParams(food.productCode, marketLevel)}`}
              className="inline-flex min-h-10 items-center rounded-lg border border-border px-3 text-sm font-medium hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              {food.name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function allRegionsSearchParams(
  productCode: string,
  marketLevel: AllRegionsPricesScreen["filters"]["marketLevel"],
): URLSearchParams {
  const searchParams = new URLSearchParams({
    region: ALL_REGIONS_SEARCH_VALUE,
    alimento: productCode,
  });
  if (marketLevel) {
    searchParams.set("precio", MARKET_LEVEL_SEARCH_VALUES[marketLevel]);
  }
  return searchParams;
}

function pricesSearchParams({ region, filters }: RegionPricesScreen): URLSearchParams {
  const searchParams = new URLSearchParams({ region: region.code });
  if (filters.food) {
    searchParams.set("alimento", filters.food.productCode);
  }
  if (filters.marketLevel) {
    searchParams.set("precio", MARKET_LEVEL_SEARCH_VALUES[filters.marketLevel]);
  }
  return searchParams;
}
