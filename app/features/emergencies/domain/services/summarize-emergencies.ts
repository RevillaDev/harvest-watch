import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";
import {
  addMonths,
  type CalendarMonth,
  monthOf,
} from "~/shared/domain/value-objects/calendar-month";

import type { EmergencyRecord } from "../entities/emergency-record";
import { HEAVY_RAIN_HAZARD_TYPE, isOfHazardType } from "../value-objects/hazard-type";
import { toRegionCode } from "../value-objects/region-code";

export type EmergencyPeriod = Readonly<{ from: CalendarDate; until: CalendarDate }>;

export type EmergencyTotals = Readonly<{
  emergencies: number;
  cropHectaresDamaged: number;
  homelessPeople: number;
  deaths: number;
}>;

export type MonthlyEmergencies = Readonly<{ month: CalendarMonth; emergencies: number }>;

export type YearlyEmergencies = Readonly<{ year: number; emergencies: number }>;

export type HazardEmergencies = Readonly<{ hazard: string; emergencies: number }>;

export type DamageFigures = Readonly<{
  emergencies: number;
  heavyRainEmergencies: number;
  affectedPeople: number;
  homelessPeople: number;
  cropHectaresDestroyed: number;
  cropHectaresDamaged: number;
  roadKilometersDamaged: number;
}>;

export type DepartmentDamage = DamageFigures & Readonly<{ regionCode: string; department: string }>;

export type DistrictDamage = DamageFigures &
  Readonly<{ districtUbigeo: string; province: string; district: string }>;

export type EmergencySummary = Readonly<{
  totals: EmergencyTotals;
  monthly: readonly MonthlyEmergencies[];
  hazards: readonly HazardEmergencies[];
  departments: readonly DepartmentDamage[];
}>;

export function findEmergencyPeriod(records: readonly EmergencyRecord[]): EmergencyPeriod | null {
  if (records.length === 0) {
    return null;
  }
  const days = records.map((record) => record.occurredOn).sort(compareDates);
  return { from: days[0], until: days[days.length - 1] };
}

export function summarizeEmergencies(
  records: readonly EmergencyRecord[],
  period: EmergencyPeriod,
): EmergencySummary {
  return {
    totals: {
      emergencies: records.length,
      cropHectaresDamaged: sumExactly(records.map(cropHectaresDamaged)),
      homelessPeople: sum(records.map((record) => record.homelessPeople)),
      deaths: sum(records.map((record) => record.deaths)),
    },
    monthly: countPerMonth(records, period),
    hazards: countPerHazard(records),
    departments: sortByCroplandDamaged(
      [...groupBy(records, (record) => record.department)].map(([department, group]) => ({
        regionCode: toRegionCode(department),
        department,
        ...addUpDamage(group),
      })),
      (damage) => damage.department,
    ),
  };
}

export function summarizeDistricts(records: readonly EmergencyRecord[]): DistrictDamage[] {
  return sortByCroplandDamaged(
    [...groupBy(records, (record) => record.districtUbigeo)].map(([districtUbigeo, group]) => ({
      districtUbigeo,
      province: group[0].province,
      district: group[0].district,
      ...addUpDamage(group),
    })),
    (damage) => damage.district,
  );
}

export function countPerYear(
  records: readonly EmergencyRecord[],
  { from, until }: EmergencyPeriod,
): YearlyEmergencies[] {
  const counts = new Map<number, number>();
  for (const { occurredOn } of records) {
    counts.set(occurredOn.year, (counts.get(occurredOn.year) ?? 0) + 1);
  }
  return Array.from({ length: until.year - from.year + 1 }, (_, offset) => {
    const year = from.year + offset;
    return { year, emergencies: counts.get(year) ?? 0 };
  });
}

function countPerMonth(
  records: readonly EmergencyRecord[],
  { from, until }: EmergencyPeriod,
): MonthlyEmergencies[] {
  const counts = new Map<number, number>();
  for (const record of records) {
    const key = monthIndex(monthOf(record.occurredOn));
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  const months: MonthlyEmergencies[] = [];
  for (
    let month = monthOf(from);
    monthIndex(month) <= monthIndex(monthOf(until));
    month = addMonths(month, 1)
  ) {
    months.push({ month, emergencies: counts.get(monthIndex(month)) ?? 0 });
  }
  return months;
}

function countPerHazard(records: readonly EmergencyRecord[]): HazardEmergencies[] {
  return [...groupBy(records, (record) => record.hazard)]
    .map(([hazard, group]) => ({ hazard, emergencies: group.length }))
    .sort((a, b) => b.emergencies - a.emergencies || a.hazard.localeCompare(b.hazard, "es"));
}

function addUpDamage(records: readonly EmergencyRecord[]): DamageFigures {
  return {
    emergencies: records.length,
    heavyRainEmergencies: records.filter((record) => isOfHazardType(record, HEAVY_RAIN_HAZARD_TYPE))
      .length,
    affectedPeople: sum(records.map((record) => record.affectedPeople)),
    homelessPeople: sum(records.map((record) => record.homelessPeople)),
    cropHectaresDestroyed: sumExactly(records.map((record) => record.cropHectaresDestroyed)),
    cropHectaresDamaged: sumExactly(records.map(cropHectaresDamaged)),
    roadKilometersDamaged: sumExactly(
      records.map((record) => record.roadKilometersDestroyed + record.roadKilometersAffected),
    ),
  };
}

function sortByCroplandDamaged<Damage extends DamageFigures>(
  damages: Damage[],
  nameOf: (damage: Damage) => string,
): Damage[] {
  return damages.sort(
    (a, b) =>
      b.cropHectaresDamaged - a.cropHectaresDamaged || nameOf(a).localeCompare(nameOf(b), "es"),
  );
}

function groupBy(
  records: readonly EmergencyRecord[],
  keyOf: (record: EmergencyRecord) => string,
): Map<string, EmergencyRecord[]> {
  const groups = new Map<string, EmergencyRecord[]>();
  for (const record of records) {
    const group = groups.get(keyOf(record)) ?? [];
    group.push(record);
    groups.set(keyOf(record), group);
  }
  return groups;
}

function cropHectaresDamaged(record: EmergencyRecord): number {
  return record.cropHectaresDestroyed + record.cropHectaresAffected;
}

function sum(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

const PUBLISHED_DECIMAL_SCALE = 100_000;

function sumExactly(values: readonly number[]): number {
  return (
    sum(values.map((value) => Math.round(value * PUBLISHED_DECIMAL_SCALE))) /
    PUBLISHED_DECIMAL_SCALE
  );
}

function compareDates(a: CalendarDate, b: CalendarDate): number {
  return a.year - b.year || a.month - b.month || a.day - b.day;
}

function monthIndex({ year, month }: CalendarMonth): number {
  return year * 12 + month;
}
