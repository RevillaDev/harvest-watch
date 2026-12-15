import { formatMonthName, formatShortDate } from "~/shared/lib/format-date";
import { formatDecimal } from "~/shared/lib/format-decimal";
import { SourceTag } from "~/shared/ui/molecules/SourceTag";

import type {
  LemonRiseInLimaAndPiuraBlock,
  RegionalLemonRise,
} from "../../../application/use-cases/get-lemon-rise-in-lima-and-piura";

type LemonRiseNoteProps = {
  lemonRise: LemonRiseInLimaAndPiuraBlock;
};

export function LemonRiseNote({ lemonRise }: LemonRiseNoteProps) {
  if (lemonRise.status === "unavailable") {
    return null;
  }

  const { previousMonth, currentMonth, regions, provenance } = lemonRise.data;
  const comparedRegions = regions.map(describeRegionalRise);
  const listed =
    comparedRegions.length === 1
      ? comparedRegions[0]
      : `${comparedRegions.slice(0, -1).join(", ")} y ${comparedRegions.at(-1)}`;

  return (
    <div className="flex flex-col gap-1 rounded-lg bg-muted p-3">
      <p className="text-sm">
        Limón sutil en bolsa, mayorista, {monthName(currentMonth.month)} (en curso) frente a{" "}
        {monthName(previousMonth.month)}: {listed}.
      </p>
      <SourceTag
        source={provenance.source}
        dateLabel={formatShortDate(provenance.observedAt)}
        kind={provenance.kind}
      />
    </div>
  );
}

function describeRegionalRise({
  regionName,
  pricePerKilogram,
  variationPercentage,
}: RegionalLemonRise): string {
  const price = `(S/ ${formatDecimal(pricePerKilogram, 2)} por kg)`;
  const roundedVariation = Math.round(variationPercentage * 10) / 10;
  if (roundedVariation === 0) {
    return `en ${regionName} no cambia ${price}`;
  }
  const direction = roundedVariation > 0 ? "sube" : "baja";
  return `en ${regionName} ${direction} ${formatDecimal(Math.abs(roundedVariation), 1)} % ${price}`;
}

function monthName(month: number): string {
  return formatMonthName(month).toLocaleLowerCase("es");
}
