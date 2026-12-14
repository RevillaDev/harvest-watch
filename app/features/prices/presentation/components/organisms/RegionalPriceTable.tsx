import { Fragment, useId } from "react";

import { formatDecimal } from "~/shared/lib/format-decimal";
import { formatMonthName, formatShortDate } from "~/shared/lib/format-date";
import { CsvDownloadLink } from "~/shared/ui/molecules/CsvDownloadLink";
import { SourceTag } from "~/shared/ui/molecules/SourceTag";

import type {
  RegionalPrices,
  VarietyPriceRow,
} from "../../../application/use-cases/get-regional-prices";
import { PRICE_RISK_RULE, PriceRiskChip } from "../molecules/PriceRiskChip";
import { PriceVariation } from "../molecules/PriceVariation";

type MarketLevel = VarietyPriceRow["marketLevel"];

const MARKET_LEVEL_LABELS: Record<MarketLevel, string> = {
  wholesale: "Mayorista",
  retail: "Minorista",
};

const MISSING_PRICES_MESSAGES: Record<MarketLevel | "any", string> = {
  any: "SISAP no publica precios en esta región.",
  wholesale: "SISAP no publica precios mayoristas en esta región.",
  retail: "SISAP no publica precios minoristas en esta región.",
};

type RegionalPriceTableProps = {
  regionalPrices: RegionalPrices;
  marketLevelFilter: MarketLevel | null;
  downloadHref: string;
};

export function RegionalPriceTable({
  regionalPrices,
  marketLevelFilter,
  downloadHref,
}: RegionalPriceTableProps) {
  const headingId = useId();
  const { region, months, foods, provenance } = regionalPrices;
  const columnCount = months.length + 4;

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex max-w-3xl flex-col gap-1">
          <h2 id={headingId} className="text-base font-semibold">
            Precios en {region.name}
          </h2>
          <p className="text-sm text-muted-foreground">
            Promedio mensual por kilo, en soles, en mercados mayoristas y minoristas. La variación
            compara el mes en curso con el anterior.
          </p>
        </div>
        <CsvDownloadLink href={downloadHref} />
      </div>
      <div
        role="group"
        aria-label={`Tabla de precios en ${region.name}`}
        tabIndex={0}
        className="relative overflow-x-auto rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <table className="w-full min-w-2xl border-collapse text-sm">
          <thead>
            <tr className="border-b border-border text-muted-foreground">
              <th scope="col" className="px-3 py-2 text-left font-medium">
                Variedad
              </th>
              <th scope="col" className="px-3 py-2 text-left font-medium">
                Mercado
              </th>
              {months.map((month, index) => (
                <th
                  key={`${month.year}-${month.month}`}
                  scope="col"
                  className="px-3 py-2 text-right font-medium"
                >
                  {formatMonthName(month.month)} {month.year}
                  {index === months.length - 1 ? " (en curso)" : null}
                </th>
              ))}
              <th scope="col" className="px-3 py-2 text-right font-medium">
                Variación
              </th>
              <th scope="col" className="px-3 py-2 text-left font-medium">
                Riesgo
              </th>
            </tr>
          </thead>
          <tbody>
            {foods.map((food) => (
              <Fragment key={food.productCode}>
                <tr className="border-b border-border bg-muted/50">
                  <th
                    scope="rowgroup"
                    colSpan={columnCount}
                    role="rowheader"
                    className="px-3 py-2 text-left font-semibold"
                  >
                    {food.foodName}
                  </th>
                </tr>
                {food.rows.length === 0 ? (
                  <tr className="border-b border-border">
                    <td colSpan={columnCount} className="px-3 py-2 text-muted-foreground">
                      <span className="sr-only">{food.foodName}: </span>
                      {MISSING_PRICES_MESSAGES[marketLevelFilter ?? "any"]}
                    </td>
                  </tr>
                ) : (
                  food.rows.map((row) => (
                    <tr
                      key={`${row.varietyCode}-${row.marketLevel}`}
                      className="border-b border-border last:border-b-0"
                    >
                      <td className="px-3 py-2">
                        <span className="block">{row.varietyName}</span>
                        {row.publishedUnit.kilograms === 1 ? null : (
                          <span className="block text-xs text-muted-foreground">
                            Publicado por {row.publishedUnit.name.toLocaleLowerCase("es-PE")} de{" "}
                            {formatDecimal(row.publishedUnit.kilograms, 0)} kg
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2">{MARKET_LEVEL_LABELS[row.marketLevel]}</td>
                      {row.pricesPerKilogram.map((price, index) => (
                        <td key={index} className="px-3 py-2 text-right tabular-nums">
                          {price === null ? (
                            <span className="text-muted-foreground">Sin dato</span>
                          ) : (
                            `S/ ${formatDecimal(price, 2)}`
                          )}
                        </td>
                      ))}
                      <td className="px-3 py-2 text-right">
                        <PriceVariation percentage={row.variationPercentage} />
                      </td>
                      <td className="px-3 py-2">
                        {row.riskLevel === null ? (
                          <span className="text-muted-foreground">Sin dato</span>
                        ) : (
                          <PriceRiskChip riskLevel={row.riskLevel} />
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-col gap-0.5">
        <SourceTag
          source={provenance.source}
          dateLabel={formatShortDate(provenance.observedAt)}
          kind={provenance.kind}
        />
        <p className="text-xs text-muted-foreground">
          El precio por kg y la variación los calcula Harvest Watch con la equivalencia que publica
          SISAP.
        </p>
        <p className="text-xs text-muted-foreground">{PRICE_RISK_RULE}</p>
      </div>
    </section>
  );
}
