import { formatMonthName, formatShortDate } from "~/shared/lib/format-date";
import { formatDecimal, formatSignedDecimal } from "~/shared/lib/format-decimal";
import { KeyFigureTile, KeyFigureValue } from "~/shared/ui/molecules/KeyFigureTile";
import { SourceTag } from "~/shared/ui/molecules/SourceTag";
import { UnavailableDataNotice } from "~/shared/ui/molecules/UnavailableDataNotice";

import type { LimaInflationBlock } from "../../../application/use-cases/get-lima-inflation";

const TITLE = "Inflación Lima · 12 meses";

type LimaInflationTileProps = {
  limaInflation: LimaInflationBlock;
};

export function LimaInflationTile({ limaInflation }: LimaInflationTileProps) {
  if (limaInflation.status === "unavailable") {
    return (
      <UnavailableDataNotice
        title={TITLE}
        message="No pudimos obtener los datos del BCRP. Vuelve a intentarlo más tarde."
      />
    );
  }

  const {
    month,
    twelveMonthInflationPercentage,
    foodAndBeveragesMonthlyChangePercentage,
    provenance,
  } = limaInflation.data;
  const monthName = formatMonthName(month.month);

  return (
    <KeyFigureTile title={TITLE}>
      <KeyFigureValue>{formatDecimal(twelveMonthInflationPercentage, 2)} %</KeyFigureValue>
      <p className="text-sm text-muted-foreground">
        {monthName} {month.year}.
      </p>
      {foodAndBeveragesMonthlyChangePercentage === null ? null : (
        <p className="text-sm">
          Alimentos y bebidas: {formatSignedDecimal(foodAndBeveragesMonthlyChangePercentage, 1)} %
          solo en {monthName.toLocaleLowerCase("es")}.
        </p>
      )}
      <div className="mt-auto flex flex-col gap-1">
        <SourceTag
          source={provenance.source}
          dateLabel={formatShortDate(provenance.observedAt)}
          kind={provenance.kind}
        />
        {foodAndBeveragesMonthlyChangePercentage === null ? null : (
          <p className="text-xs text-muted-foreground">
            La variación de alimentos la calcula Harvest Watch con el índice del BCRP.
          </p>
        )}
      </div>
    </KeyFigureTile>
  );
}
