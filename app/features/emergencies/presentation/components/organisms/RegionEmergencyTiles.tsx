import { formatGroupedDecimal } from "~/shared/lib/format-decimal";
import { KeyFigureTile, KeyFigureValue } from "~/shared/ui/molecules/KeyFigureTile";
import { SourceTag } from "~/shared/ui/molecules/SourceTag";
import { UnavailableDataNotice } from "~/shared/ui/molecules/UnavailableDataNotice";

import type { RegionEmergenciesBlock } from "../../../application/use-cases/get-region-emergencies";
import { formatPeriodRange } from "../../format-emergency-period";

type RegionEmergencyTilesProps = {
  regionEmergencies: RegionEmergenciesBlock;
  areaName?: string;
};

export function RegionEmergencyTiles({ regionEmergencies, areaName }: RegionEmergencyTilesProps) {
  if (regionEmergencies.status === "unavailable") {
    return (
      <UnavailableDataNotice
        title="Emergencias en la región"
        message="No pudimos obtener los datos abiertos de INDECI. Vuelve a intentarlo en unos minutos."
      />
    );
  }

  const { period, damage, deaths, provenance } = regionEmergencies.data;
  const year = period.until.year;
  const areaSuffix = areaName ? ` · ${areaName}` : "";
  const source = (
    <div className="mt-auto">
      <SourceTag
        source={provenance.source}
        dateLabel={formatPeriodRange(period)}
        kind={provenance.kind}
      />
    </div>
  );

  return (
    <>
      <KeyFigureTile title={`Emergencias en ${year}${areaSuffix}`}>
        <KeyFigureValue>{formatGroupedDecimal(damage.emergencies, 0)}</KeyFigureValue>
        <p className="text-sm">
          {formatGroupedDecimal(damage.heavyRainEmergencies, 0)} por lluvias intensas ·{" "}
          {formatGroupedDecimal(damage.affectedPeople, 0)} personas afectadas ·{" "}
          {formatGroupedDecimal(deaths, 0)} {deaths === 1 ? "fallecido" : "fallecidos"}.
        </p>
        {source}
      </KeyFigureTile>
      <KeyFigureTile title={`Cultivos dañados en ${year}${areaSuffix}`}>
        <KeyFigureValue>{formatGroupedDecimal(damage.cropHectaresDamaged, 0)} ha</KeyFigureValue>
        <p className="text-sm">
          {formatGroupedDecimal(damage.cropHectaresDestroyed, 0)} ha destruidas. Además,{" "}
          {formatGroupedDecimal(damage.roadKilometersDamaged, 0)} km de vías dañadas.
        </p>
        {source}
      </KeyFigureTile>
    </>
  );
}
