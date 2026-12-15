import { ArrowRight } from "lucide-react";
import { useId } from "react";
import { Link } from "react-router";

import { formatMonthName, formatShortDate } from "~/shared/lib/format-date";
import { formatDecimal } from "~/shared/lib/format-decimal";
import { SourceTag } from "~/shared/ui/molecules/SourceTag";
import { UnavailableDataNotice } from "~/shared/ui/molecules/UnavailableDataNotice";

import type { NationalPriceRisksBlock } from "../../../application/use-cases/get-national-price-risks";
import { PRICE_RISK_RULE, PriceRiskChip } from "../molecules/PriceRiskChip";
import { PriceVariation } from "../molecules/PriceVariation";

const TITLE = "Alimentos con riesgo de alza";
const MARKET_LEVEL_LABELS = { wholesale: "mayorista", retail: "minorista" } as const;
const COLUMN_LABELS = ["Alimento", "Mercado"] as const;

type NationalPriceRiskTableProps = {
  nationalPriceRisks: NationalPriceRisksBlock;
};

export function NationalPriceRiskTable({ nationalPriceRisks }: NationalPriceRiskTableProps) {
  const headingId = useId();
  if (nationalPriceRisks.status === "unavailable") {
    return (
      <UnavailableDataNotice
        title={TITLE}
        message="No pudimos obtener los precios de MIDAGRI (SISAP). Vuelve a intentarlo en unos minutos."
      />
    );
  }

  const { rows, previousMonth, currentMonth, regionsRead, regionsAsked, region, provenance } =
    nationalPriceRisks.data;
  const previousMonthName = formatMonthName(previousMonth.month);
  const currentMonthName = formatMonthName(currentMonth.month);
  const monthComparison = `${currentMonthName.toLocaleLowerCase("es")} frente a ${previousMonthName.toLocaleLowerCase("es")}`;

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex max-w-3xl flex-col gap-1">
          <h2 id={headingId} className="text-base font-semibold">
            {region === null ? TITLE : `${TITLE} en ${region.name}`}
          </h2>
          <p className="text-sm text-muted-foreground">
            {region === null
              ? `Para cada alimento, la región donde más subió su precio por kg en ${monthComparison}, entre ${regionsRead} de ${regionsAsked} regiones de SISAP.`
              : `Para cada alimento, la variedad y el mercado donde más subió su precio por kg en ${monthComparison} en ${region.name}, según SISAP.`}
          </p>
        </div>
        <Link
          to={region === null ? "/precios" : `/precios?region=${region.code}`}
          className="inline-flex items-center gap-1 text-sm font-medium underline underline-offset-4 hover:text-primary"
        >
          {region === null ? "Ver todos los precios" : `Ver los precios de ${region.name}`}
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
      <div
        role="group"
        aria-label="Tabla de alimentos con riesgo de alza"
        tabIndex={0}
        className="overflow-x-auto rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <table className="w-full min-w-2xl border-collapse text-sm">
          <thead>
            <tr className="border-b border-border text-muted-foreground">
              {COLUMN_LABELS.map((label) => (
                <th key={label} scope="col" className="px-3 py-2 text-left font-medium">
                  {label}
                </th>
              ))}
              {[previousMonthName, currentMonthName, "Variación"].map((label) => (
                <th key={label} scope="col" className="px-3 py-2 text-right font-medium">
                  {label}
                </th>
              ))}
              <th scope="col" className="px-3 py-2 text-left font-medium">
                Riesgo
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((rise) => (
              <tr key={rise.productCode} className="border-b border-border last:border-b-0">
                <td className="px-3 py-2">
                  <span className="block font-medium">{rise.foodName}</span>
                  <span className="block text-muted-foreground">{rise.varietyName}</span>
                </td>
                <td className="px-3 py-2">
                  {rise.regionName} ({MARKET_LEVEL_LABELS[rise.marketLevel]})
                </td>
                <td className="px-3 py-2 text-right tabular-nums">
                  S/ {formatDecimal(rise.previousPricePerKilogram, 2)}
                </td>
                <td className="px-3 py-2 text-right tabular-nums">
                  S/ {formatDecimal(rise.pricePerKilogram, 2)}
                </td>
                <td className="px-3 py-2 text-right">
                  <PriceVariation percentage={rise.variationPercentage} />
                </td>
                <td className="px-3 py-2">
                  {rise.riskLevel === null ? null : <PriceRiskChip riskLevel={rise.riskLevel} />}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <SourceTag
        source={provenance.source}
        dateLabel={formatShortDate(provenance.observedAt)}
        kind={provenance.kind}
      />
      <p className="text-xs text-muted-foreground">{PRICE_RISK_RULE}</p>
    </section>
  );
}
