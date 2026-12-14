import { Info } from "lucide-react";
import type { ReactNode } from "react";

import { type RainRiskScenariosBlock, RainRiskScenariosSection } from "~/features/el-nino";
import { formatShortDate } from "~/shared/lib/format-date";
import { CsvDownloadLink } from "~/shared/ui/molecules/CsvDownloadLink";
import { PageHeading } from "~/shared/ui/molecules/PageHeading";
import { UnavailableDataNotice } from "~/shared/ui/molecules/UnavailableDataNotice";

import type {
  AffectedZones,
  AffectedZonesBlock,
} from "../../application/use-cases/get-affected-zones";
import type { CurrentSeasonEmergenciesBlock } from "../../application/use-cases/get-current-season-emergencies";
import type { RiverAlertsBlock } from "../../application/use-cases/get-river-alerts";
import { isLatestPeriod, periodCodeInSearch, searchFor } from "../affected-zones-search";
import { EmergencyFilterForm } from "../components/molecules/EmergencyFilterForm";
import { CurrentSeasonEmergencies } from "../components/organisms/CurrentSeasonEmergencies";
import { DepartmentDamageTable } from "../components/organisms/DepartmentDamageTable";
import { DistrictDamageTable } from "../components/organisms/DistrictDamageTable";
import { EmergenciesOverTime } from "../components/organisms/EmergenciesOverTime";
import { EmergencyKeyFigures } from "../components/organisms/EmergencyKeyFigures";
import { RiverAlerts } from "../components/organisms/RiverAlerts";
import { formatPeriodRange } from "../format-emergency-period";

const CSV_PATH = "/zonas-afectadas.csv";

type AffectedZonesPageProps = {
  affectedZones: AffectedZonesBlock;
  rainRiskScenarios: RainRiskScenariosBlock;
  currentSeason: CurrentSeasonEmergenciesBlock;
  riverAlerts: RiverAlertsBlock;
};

export function AffectedZonesPage({
  affectedZones,
  rainRiskScenarios,
  currentSeason,
  riverAlerts,
}: AffectedZonesPageProps) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeading
        eyebrow="Zonas afectadas · emergencias y escenarios de riesgo"
        title="Dónde golpean las lluvias y cuántos cultivos se pierden"
      >
        <p>
          Emergencias que registró INDECI en cada región: cuántas hubo, qué peligros las causaron y
          cuántos cultivos se perdieron.
        </p>
      </PageHeading>
      {affectedZones.status === "available" ? (
        <AvailableAffectedZones affectedZones={affectedZones.data} />
      ) : (
        <UnavailableDataNotice
          title="Emergencias registradas por INDECI"
          message="No pudimos obtener los datos abiertos de INDECI. Vuelve a intentarlo en unos minutos."
        />
      )}
      <CurrentSeasonEmergencies currentSeason={currentSeason} />
      <RainRiskScenariosSection rainRiskScenarios={rainRiskScenarios} />
      <RiverAlerts riverAlerts={riverAlerts} />
    </div>
  );
}

function AvailableAffectedZones({ affectedZones }: { affectedZones: AffectedZones }) {
  const { period, filters } = affectedZones;
  const periodLabel = formatPeriodRange(period);
  const csvDownloadLink = (
    <CsvDownloadLink
      href={`${CSV_PATH}${searchFor({
        periodCode: periodCodeInSearch(affectedZones),
        hazardCode: filters.hazardType?.code ?? null,
        regionCode: filters.region?.code ?? null,
      })}`}
    />
  );

  return (
    <>
      <div className="flex flex-col gap-2">
        <EmergencyFilterForm
          periods={affectedZones.periods}
          hazardTypes={affectedZones.hazardTypes}
          regions={affectedZones.regions}
          filters={filters}
        />
        {filters.hazardType?.isRecordedInPeriod ? (
          <p className="text-sm">{describeHazardFilter(filters.hazardType)}</p>
        ) : null}
      </div>
      <p
        role="note"
        className="flex items-start gap-2 rounded-lg border border-border bg-muted px-3 py-2 text-sm"
      >
        <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        {isLatestPeriod(affectedZones)
          ? `Los datos abiertos de INDECI llegan hasta el ${formatShortDate(period.until)}. Las emergencias de la temporada de lluvias actual todavía no están en esta fuente.`
          : `Historial de INDECI del ${formatShortDate(period.from)} al ${formatShortDate(period.until)}. En este archivo INDECI agrupa los peligros en tipos más amplios que desde 2026.`}
      </p>
      {filters.hazardType && !filters.hazardType.isRecordedInPeriod ? (
        <p
          role="status"
          className="flex items-start gap-2 rounded-xl border border-dashed border-border bg-card p-5 text-sm text-card-foreground"
        >
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          INDECI separa las heladas solo desde 2026. En {filters.period.label} las agrupa con el
          friaje, las nevadas y los descensos de temperatura en «Bajas temperaturas».
        </p>
      ) : (
        <AffectedZonesFigures
          affectedZones={affectedZones}
          periodLabel={periodLabel}
          csvDownloadLink={csvDownloadLink}
        />
      )}
    </>
  );
}

function AffectedZonesFigures({
  affectedZones,
  periodLabel,
  csvDownloadLink,
}: {
  affectedZones: AffectedZones;
  periodLabel: string;
  csvDownloadLink: ReactNode;
}) {
  const { selectedRegion } = affectedZones;

  return (
    <>
      <EmergencyKeyFigures affectedZones={affectedZones} periodLabel={periodLabel} />
      <EmergenciesOverTime affectedZones={affectedZones} periodLabel={periodLabel} />
      <DepartmentDamageTable
        affectedZones={affectedZones}
        periodLabel={periodLabel}
        downloadSlot={selectedRegion ? null : csvDownloadLink}
      />
      {selectedRegion ? (
        <DistrictDamageTable
          selectedRegion={selectedRegion}
          affectedZones={affectedZones}
          periodLabel={periodLabel}
          downloadSlot={csvDownloadLink}
        />
      ) : null}
    </>
  );
}

function describeHazardFilter(
  hazardType: NonNullable<AffectedZones["filters"]["hazardType"]>,
): string {
  const onlyType = `Solo emergencias de tipo ${hazardType.label}.`;
  if (hazardType.coveredHazards.length <= 1) {
    return onlyType;
  }
  const coveredHazards = new Intl.ListFormat("es", { type: "conjunction" }).format(
    hazardType.coveredHazards,
  );
  return `${onlyType} Incluye estos tipos de INDECI: ${coveredHazards}.`;
}
