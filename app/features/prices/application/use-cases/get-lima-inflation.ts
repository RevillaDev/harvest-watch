import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";
import {
  addMonths,
  type CalendarMonth,
  monthOf,
} from "~/shared/domain/value-objects/calendar-month";
import type { DataProvenance } from "~/shared/domain/value-objects/data-provenance";

import type {
  LimaConsumerPriceRepository,
  MonthlyConsumerPrices,
} from "../../domain/ports/lima-consumer-price-repository";
import { calculatePriceVariationPercentage } from "../../domain/services/price-per-kilogram";
import {
  BCRP_INFLATION_TARGET,
  compareWithInflationTarget,
  type InflationTarget,
  type InflationTargetComparison,
} from "../../domain/value-objects/inflation-target";

export type LimaInflation = Readonly<{
  month: CalendarMonth;
  twelveMonthInflationPercentage: number;
  target: InflationTarget;
  targetComparison: InflationTargetComparison;
  foodAndBeveragesMonthlyChangePercentage: number | null;
  provenance: DataProvenance;
  foodChangeKind: "calculated";
}>;

export type LimaInflationBlock =
  Readonly<{ status: "available"; data: LimaInflation }> | Readonly<{ status: "unavailable" }>;

const MONTHS_REQUESTED_BEFORE_THE_CURRENT_ONE = 3;

type Dependencies = {
  limaConsumerPriceRepository: LimaConsumerPriceRepository;
};

export function makeGetLimaInflation({ limaConsumerPriceRepository }: Dependencies) {
  return async function getLimaInflation({
    today,
  }: {
    today: CalendarDate;
  }): Promise<LimaInflationBlock> {
    const currentMonth = monthOf(today);
    try {
      const { months, provenance } = await limaConsumerPriceRepository.fetchMonthlyConsumerPrices({
        from: addMonths(currentMonth, -MONTHS_REQUESTED_BEFORE_THE_CURRENT_ONE),
        until: currentMonth,
      });
      const latest = [...months]
        .reverse()
        .find((monthlyPrices) => monthlyPrices.twelveMonthInflationPercentage !== null);
      if (!latest || latest.twelveMonthInflationPercentage === null) {
        return { status: "unavailable" };
      }

      return {
        status: "available",
        data: {
          month: latest.month,
          twelveMonthInflationPercentage: latest.twelveMonthInflationPercentage,
          target: BCRP_INFLATION_TARGET,
          targetComparison: compareWithInflationTarget(latest.twelveMonthInflationPercentage),
          foodAndBeveragesMonthlyChangePercentage: foodChangeInto(latest, months),
          provenance,
          foodChangeKind: "calculated",
        },
      };
    } catch {
      return { status: "unavailable" };
    }
  };
}

function foodChangeInto(
  latest: MonthlyConsumerPrices,
  months: readonly MonthlyConsumerPrices[],
): number | null {
  const monthBefore = addMonths(latest.month, -1);
  const previous = months.find(
    ({ month }) => month.year === monthBefore.year && month.month === monthBefore.month,
  );
  return calculatePriceVariationPercentage(
    previous?.foodAndBeveragesIndex ?? null,
    latest.foodAndBeveragesIndex,
  );
}
