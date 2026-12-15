import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";
import type { CalendarMonth } from "~/shared/domain/value-objects/calendar-month";
import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

import type { RegionalPrices } from "./get-regional-prices";

const LEMON_PRODUCT_CODE = "0611";
const BAG_LEMON_VARIETY_CODE = "061101";
const COMPARED_REGION_CODES = ["150000", "200000"] as const;

export type RegionalLemonRise = Readonly<{
  regionName: string;
  pricePerKilogram: number;
  variationPercentage: number;
}>;

export type LemonRiseInLimaAndPiura = Readonly<{
  previousMonth: CalendarMonth;
  currentMonth: CalendarMonth;
  regions: readonly RegionalLemonRise[];
  provenance: DataProvenance;
}>;

export type LemonRiseInLimaAndPiuraBlock =
  | Readonly<{ status: "available"; data: LemonRiseInLimaAndPiura }>
  | Readonly<{ status: "unavailable" }>;

type Dependencies = {
  getRegionalPrices: (input: {
    regionCode: string | null;
    today: CalendarDate;
  }) => Promise<RegionalPrices>;
};

export function makeGetLemonRiseInLimaAndPiura({ getRegionalPrices }: Dependencies) {
  return async function getLemonRiseInLimaAndPiura({
    today,
  }: {
    today: CalendarDate;
  }): Promise<LemonRiseInLimaAndPiuraBlock> {
    let regionalPrices: RegionalPrices[];
    try {
      regionalPrices = await Promise.all(
        COMPARED_REGION_CODES.map((regionCode) => getRegionalPrices({ regionCode, today })),
      );
    } catch {
      return { status: "unavailable" };
    }

    const regions = regionalPrices.map(toRegionalLemonRise);
    const [firstRegion] = regionalPrices;
    const previousMonth = firstRegion.months.at(-2);
    const currentMonth = firstRegion.months.at(-1);
    if (!previousMonth || !currentMonth || regions.some((region) => region === null)) {
      return { status: "unavailable" };
    }

    return {
      status: "available",
      data: {
        previousMonth,
        currentMonth,
        regions: regions.filter((region): region is RegionalLemonRise => region !== null),
        provenance: { ...firstRegion.provenance, kind: "calculated" },
      },
    };
  };
}

function toRegionalLemonRise({ region, foods }: RegionalPrices): RegionalLemonRise | null {
  const bagLemon = foods
    .find((food) => food.productCode === LEMON_PRODUCT_CODE)
    ?.rows.find(
      (row) => row.varietyCode === BAG_LEMON_VARIETY_CODE && row.marketLevel === "wholesale",
    );
  const pricePerKilogram = bagLemon?.pricesPerKilogram.at(-1);
  if (
    !bagLemon ||
    bagLemon.variationPercentage === null ||
    pricePerKilogram === null ||
    pricePerKilogram === undefined
  ) {
    return null;
  }
  return {
    regionName: region.name,
    pricePerKilogram,
    variationPercentage: bagLemon.variationPercentage,
  };
}
