import { writeCsvDocument } from "~/shared/application/csv-document";
import { type CalendarDate, formatIsoDate } from "~/shared/domain/value-objects/calendar-date";

import type { EmergencyRecordRepository } from "../../domain/ports/emergency-record-repository";
import {
  type DamageFigures,
  summarizeDistricts,
  summarizeEmergencies,
} from "../../domain/services/summarize-emergencies";
import { type EmergencySelection, selectEmergencies } from "../select-emergencies";

export type AffectedZonesCsv = Readonly<{ fileName: string; content: string }>;

type Dependencies = {
  emergencyRecordRepository: EmergencyRecordRepository;
};

const ALL_HAZARD_TYPES = "Todos";
const CALCULATED_FROM_OFFICIAL = "Calculado por Harvest Watch a partir de dato oficial";
const DAMAGE_COLUMNS = [
  "Emergencias",
  "Emergencias por lluvias intensas",
  "Afectados",
  "Damnificados",
  "Ha de cultivo destruidas",
  "Ha de cultivo dañadas (destruidas + afectadas)",
  "Km de vías dañadas (destruidos + afectados)",
];
const SOURCE_COLUMNS = [
  "Tipo de peligro",
  "Desde",
  "Hasta",
  "Fuente",
  "Fecha de consulta",
  "Tipo de dato",
];

export function makeGetAffectedZonesCsv({ emergencyRecordRepository }: Dependencies) {
  return async function getAffectedZonesCsv(
    selection: EmergencySelection & Readonly<{ today: CalendarDate }>,
  ): Promise<AffectedZonesCsv | null> {
    try {
      const selected = await selectEmergencies(emergencyRecordRepository, selection);
      if (!selected) {
        return null;
      }
      const { period, provenance, hazardType, region } = selected;
      const sourceFields = [
        hazardType?.label ?? ALL_HAZARD_TYPES,
        formatIsoDate(period.from),
        formatIsoDate(period.until),
        provenance.source,
        formatIsoDate(provenance.retrievedAt),
        CALCULATED_FROM_OFFICIAL,
      ];

      const rows = region
        ? [
            ["Región", "Provincia", "Distrito", "UBIGEO", ...DAMAGE_COLUMNS, ...SOURCE_COLUMNS],
            ...summarizeDistricts(selected.regionRecords).map((damage) => [
              region.name,
              damage.province,
              damage.district,
              damage.districtUbigeo,
              ...damageFields(damage),
              ...sourceFields,
            ]),
          ]
        : [
            ["Región", ...DAMAGE_COLUMNS, ...SOURCE_COLUMNS],
            ...summarizeEmergencies(selected.records, period).departments.map((damage) => [
              damage.department,
              ...damageFields(damage),
              ...sourceFields,
            ]),
          ];

      const nameParts = [region?.code ?? "peru", hazardType?.code].filter(Boolean);
      return {
        fileName: `zonas-afectadas-${nameParts.join("-")}-${formatIsoDate(selection.today)}.csv`,
        content: writeCsvDocument(rows),
      };
    } catch {
      return null;
    }
  };
}

function damageFields(damage: DamageFigures): string[] {
  return [
    damage.emergencies,
    damage.heavyRainEmergencies,
    damage.affectedPeople,
    damage.homelessPeople,
    damage.cropHectaresDestroyed,
    damage.cropHectaresDamaged,
    damage.roadKilometersDamaged,
  ].map(String);
}
