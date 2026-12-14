import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";
import {
  addMonths,
  type CalendarMonth,
  monthOf,
} from "~/shared/domain/value-objects/calendar-month";

import type { EmergencyRecord } from "../entities/emergency-record";

const HEAVY_RAIN_HAZARD = "lluvias intensas";

export type EmergencyPeriod = Readonly<{ from: CalendarDate; until: CalendarDate }>;

export type EmergencyTotals = Readonly<{
  emergencies: number;
  cropHectaresDamaged: number;
  homelessPeople: number;
  deaths: number;
}>;

export type MonthlyEmergencies = Readonly<{ month: CalendarMonth; emergencies: number }>;

export type HazardEmergencies = Readonly<{ hazard: string; emergencies: number }>;

export type DepartmentDamage = Readonly<{
  department: string;
  emergencies: number;
  heavyRainEmergencies: number;
  affectedPeople: number;
  homelessPeople: number;
  cropHectaresDestroyed: number;
  cropHectaresDamaged: number;
  roadKilometersDamaged: number;
}>;

export type EmergencySummary = Readonly<{
  period: EmergencyPeriod | null;
  totals: EmergencyTotals;
  monthly: readonly MonthlyEmergencies[];
  hazards: readonly HazardEmergencies[];
  departments: readonly DepartmentDamage[];
}>;

export function summarizeEmergencies(records: readonly EmergencyRecord[]): EmergencySummary {
  const period = periodOf(records);

  return {
    period,
    totals: {
      emergencies: records.length,
      cropHectaresDamaged: sumToThousandths(records.map(cropHectaresDamaged)),
      homelessPeople: sum(records.map((record) => record.homelessPeople)),
      deaths: sum(records.map((record) => record.deaths)),
    },
    monthly: period ? countPerMonth(records, period) : [],
    hazards: countPerHazard(records),
    departments: damagePerDepartment(records),
  };
}

export function isHeavyRainHazard(hazard: string): boolean {
  return hazard.toLowerCase() === HEAVY_RAIN_HAZARD;
}

function periodOf(records: readonly EmergencyRecord[]): EmergencyPeriod | null {
  if (records.length === 0) {
    return null;
  }
  const days = records.map((record) => record.occurredOn).sort(compareDates);
  return { from: days[0], until: days[days.length - 1] };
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
  const counts = new Map<string, number>();
  for (const { hazard } of records) {
    counts.set(hazard, (counts.get(hazard) ?? 0) + 1);
  }
  return [...counts]
    .map(([hazard, emergencies]) => ({ hazard, emergencies }))
    .sort((a, b) => b.emergencies - a.emergencies || a.hazard.localeCompare(b.hazard, "es"));
}

function damagePerDepartment(records: readonly EmergencyRecord[]): DepartmentDamage[] {
  const recordsByDepartment = new Map<string, EmergencyRecord[]>();
  for (const record of records) {
    const departmentRecords = recordsByDepartment.get(record.department) ?? [];
    departmentRecords.push(record);
    recordsByDepartment.set(record.department, departmentRecords);
  }
  return [...recordsByDepartment]
    .map(([department, departmentRecords]) => ({
      department,
      emergencies: departmentRecords.length,
      heavyRainEmergencies: departmentRecords.filter((record) => isHeavyRainHazard(record.hazard))
        .length,
      affectedPeople: sum(departmentRecords.map((record) => record.affectedPeople)),
      homelessPeople: sum(departmentRecords.map((record) => record.homelessPeople)),
      cropHectaresDestroyed: sumToThousandths(
        departmentRecords.map((record) => record.cropHectaresDestroyed),
      ),
      cropHectaresDamaged: sumToThousandths(departmentRecords.map(cropHectaresDamaged)),
      roadKilometersDamaged: sumToThousandths(
        departmentRecords.map(
          (record) => record.roadKilometersDestroyed + record.roadKilometersAffected,
        ),
      ),
    }))
    .sort(
      (a, b) =>
        b.cropHectaresDamaged - a.cropHectaresDamaged ||
        a.department.localeCompare(b.department, "es"),
    );
}

function cropHectaresDamaged(record: EmergencyRecord): number {
  return record.cropHectaresDestroyed + record.cropHectaresAffected;
}

function sum(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

function sumToThousandths(values: readonly number[]): number {
  return sum(values.map((value) => Math.round(value * 1000))) / 1000;
}

function compareDates(a: CalendarDate, b: CalendarDate): number {
  return a.year - b.year || a.month - b.month || a.day - b.day;
}

function monthIndex({ year, month }: CalendarMonth): number {
  return year * 12 + month;
}
