import { useId } from "react";

import { formatDecimal } from "~/shared/lib/format-decimal";
import { formatMonthName, formatShortDate } from "~/shared/lib/format-date";
import { SourceTag } from "~/shared/ui/molecules/SourceTag";

import type { FoodPriceRise } from "../../../application/largest-price-rises";
import type { RegionalPrices } from "../../../application/use-cases/get-regional-prices";
import { PRICE_RISK_RULE, PriceRiskChip } from "../molecules/PriceRiskChip";
import { PriceVariation } from "../molecules/PriceVariation";

const MARKET_LEVEL_NAMES: Record<FoodPriceRise["marketLevel"], string> = {
  wholesale: "mayorista",
  retail: "minorista",
};

type CalendarMonth = RegionalPrices["months"][number];

type LargestPriceRisesProps = {
  largestRises: readonly FoodPriceRise[];
  months: RegionalPrices["months"];
  provenance: RegionalPrices["provenance"];
};

export function LargestPriceRises({ largestRises, months, provenance }: LargestPriceRisesProps) {
  const headingId = useId();
  const [previousMonth, currentMonth] = months.slice(-2);
  const previousMonthName = lowercaseMonthName(previousMonth);
  const currentMonthName = lowercaseMonthName(currentMonth);

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <div className="flex max-w-3xl flex-col gap-1">
        <h2 id={headingId} className="text-base font-semibold">
          Mayor alza del mes por alimento
        </h2>
        <p className="text-sm text-muted-foreground">
          Para cada alimento, la variedad y el mercado cuyo precio por kilo más subió de{" "}
          {previousMonthName} a {currentMonthName} (en curso).
        </p>
      </div>
      <ul aria-label="Mayor alza por alimento" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {largestRises.map((rise) => (
          <li
            key={rise.productCode}
            className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4 text-card-foreground shadow-xs"
          >
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-sm font-medium">{rise.foodName}</h3>
              {rise.riskLevel === null ? null : <PriceRiskChip riskLevel={rise.riskLevel} />}
            </div>
            <p className="flex items-baseline gap-1">
              <span className="text-2xl font-semibold tabular-nums">
                S/ {formatDecimal(rise.pricePerKilogram, 2)}
              </span>{" "}
              <span className="text-sm text-muted-foreground">/kg</span>
            </p>
            <p className="text-sm text-muted-foreground">
              {rise.varietyName} · {MARKET_LEVEL_NAMES[rise.marketLevel]} · {currentMonthName}{" "}
              {currentMonth.year} (en curso)
            </p>
            <p className="text-sm">
              <PriceVariation percentage={rise.variationPercentage} /> frente a {previousMonthName}
            </p>
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-0.5">
        <SourceTag
          source={provenance.source}
          dateLabel={formatShortDate(provenance.observedAt)}
          kind="calculated"
        />
        <p className="text-xs text-muted-foreground">{PRICE_RISK_RULE}</p>
      </div>
    </section>
  );
}

function lowercaseMonthName({ month }: CalendarMonth): string {
  return formatMonthName(month).toLocaleLowerCase("es");
}
