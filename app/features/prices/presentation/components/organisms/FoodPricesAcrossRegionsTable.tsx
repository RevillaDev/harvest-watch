import { useId } from "react";
import { Link } from "react-router";

import { formatMonthName, formatShortDate } from "~/shared/lib/format-date";
import { formatDecimal } from "~/shared/lib/format-decimal";
import { CsvDownloadLink } from "~/shared/ui/molecules/CsvDownloadLink";
import { SourceTag } from "~/shared/ui/molecules/SourceTag";

import type { FoodPricesAcrossRegions } from "../../../application/use-cases/get-food-prices-across-regions";
import { PRICE_RISK_RULE, PriceRiskChip } from "../molecules/PriceRiskChip";
import { PriceVariation } from "../molecules/PriceVariation";

const MARKET_LEVEL_LABELS = { wholesale: "Mayorista", retail: "Minorista" } as const;

type FoodPricesAcrossRegionsTableProps = {
  foodAcrossRegions: FoodPricesAcrossRegions;
  downloadHref: string;
};

export function FoodPricesAcrossRegionsTable({
  foodAcrossRegions,
  downloadHref,
}: FoodPricesAcrossRegionsTableProps) {
  const headingId = useId();
  const { food, months, rows, provenance } = foodAcrossRegions;
  const title = `${food.foodName} en todas las regiones`;

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex max-w-3xl flex-col gap-1">
          <h2 id={headingId} className="text-base font-semibold">
            {title}
          </h2>
          <p className="text-sm text-muted-foreground">
            Promedio mensual por kilo, en soles, de la mayor a la menor variación del mes en curso
            frente al anterior.
          </p>
          <p className="text-sm text-muted-foreground">{describeCoverage(foodAcrossRegions)}</p>
        </div>
        {rows.length === 0 ? null : <CsvDownloadLink href={downloadHref} />}
      </div>
      {rows.length === 0 ? null : (
        <div
          role="group"
          aria-label={`Tabla de precios de ${food.foodName.toLocaleLowerCase("es")} en todas las regiones`}
          tabIndex={0}
          className="relative overflow-x-auto rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <table className="w-full min-w-3xl border-collapse text-sm">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th scope="col" className="px-3 py-2 text-left font-medium">
                  Región
                </th>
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
              {rows.map((row) => (
                <tr
                  key={`${row.regionCode}-${row.varietyCode}-${row.marketLevel}`}
                  className="border-b border-border last:border-b-0"
                >
                  <th scope="row" className="px-3 py-2 text-left font-medium">
                    <Link
                      to={`/precios?${new URLSearchParams({ region: row.regionCode, alimento: food.productCode })}`}
                      className="underline underline-offset-4 hover:text-primary"
                    >
                      {row.regionName}
                    </Link>
                  </th>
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
              ))}
            </tbody>
          </table>
        </div>
      )}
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

function describeCoverage({
  food,
  regionsAsked,
  regionsRead,
  regionsWithPrices,
}: FoodPricesAcrossRegions): string {
  const foodName = food.foodName.toLocaleLowerCase("es");
  const coverage =
    regionsWithPrices === 0
      ? `SISAP no publica precios de ${foodName} en ninguna región.`
      : `SISAP publica precios de ${foodName} en ${regionsWithPrices} de las ${regionsAsked} regiones.`;
  const regionsMissing = regionsAsked - regionsRead;
  if (regionsMissing === 0) {
    return coverage;
  }
  const missing =
    regionsMissing === 1 ? "1 región no respondió" : `${regionsMissing} regiones no respondieron`;
  return `${coverage} ${missing}; vuelve a intentarlo en unos minutos.`;
}
