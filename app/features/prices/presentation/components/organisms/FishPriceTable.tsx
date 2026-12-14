import { ExternalLink } from "lucide-react";
import { useId } from "react";

import { formatShortDate } from "~/shared/lib/format-date";
import { formatDecimal } from "~/shared/lib/format-decimal";
import { PendingSourceNotice } from "~/shared/ui/molecules/PendingSourceNotice";
import { SourceTag } from "~/shared/ui/molecules/SourceTag";
import { UnavailableDataNotice } from "~/shared/ui/molecules/UnavailableDataNotice";

import type { FishPricesBlock } from "../../../application/use-cases/get-fish-prices";

const TITLE = "Pescado";
const MARKET_LEVEL_LABELS = { wholesale: "mayorista", retail: "minorista" } as const;

type FishPriceTableProps = {
  fishPrices: FishPricesBlock;
};

export function FishPriceTable({ fishPrices }: FishPriceTableProps) {
  const headingId = useId();
  if (fishPrices.status === "not-recorded") {
    return (
      <PendingSourceNotice
        title={TITLE}
        message="SISAP no publica precios de pescado. Se mostrarán cuando se transcriba su fuente oficial."
      />
    );
  }
  if (fishPrices.status === "unavailable") {
    return (
      <UnavailableDataNotice
        title={TITLE}
        message="No pudimos leer el registro de precios de pescado."
      />
    );
  }
  const { prices, documentUrl, provenance } = fishPrices.data;

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 id={headingId} className="text-base font-semibold">
            {TITLE}
          </h2>
          <p className="text-sm text-muted-foreground">Precio por kg, en soles.</p>
        </div>
        <a
          href={documentUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-sm font-medium underline underline-offset-4 hover:text-primary"
        >
          Ver documento
          <ExternalLink aria-hidden="true" className="size-4" />
        </a>
      </div>
      <div
        role="group"
        aria-label="Tabla de precios de pescado"
        tabIndex={0}
        className="overflow-x-auto rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <table className="w-full min-w-md border-collapse text-sm">
          <thead>
            <tr className="border-b border-border text-muted-foreground">
              <th scope="col" className="px-3 py-2 text-left font-medium">
                Especie
              </th>
              <th scope="col" className="px-3 py-2 text-left font-medium">
                Mercado
              </th>
              <th scope="col" className="px-3 py-2 text-right font-medium">
                Precio por kg
              </th>
            </tr>
          </thead>
          <tbody>
            {prices.map((price) => (
              <tr
                key={`${price.species}-${price.market}-${price.marketLevel}`}
                className="border-b border-border last:border-b-0"
              >
                <td className="px-3 py-2 font-medium">{price.species}</td>
                <td className="px-3 py-2">
                  {price.market} ({MARKET_LEVEL_LABELS[price.marketLevel]})
                </td>
                <td className="px-3 py-2 text-right tabular-nums">
                  S/ {formatDecimal(price.pricePerKilogram, 2)}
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
    </section>
  );
}
