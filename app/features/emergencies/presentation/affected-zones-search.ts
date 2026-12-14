import type { AffectedZones } from "../application/use-cases/get-affected-zones";

type AffectedZonesSearch = Readonly<{
  periodCode: string | null;
  hazardCode: string | null;
  regionCode: string | null;
}>;

export function isLatestPeriod({ periods, filters }: AffectedZones): boolean {
  return periods[0]?.code === filters.period.code;
}

export function periodCodeInSearch(affectedZones: AffectedZones): string | null {
  return isLatestPeriod(affectedZones) ? null : affectedZones.filters.period.code;
}

export function searchFor({ periodCode, hazardCode, regionCode }: AffectedZonesSearch): string {
  const searchParams = new URLSearchParams();
  if (periodCode) {
    searchParams.set("periodo", periodCode);
  }
  if (hazardCode) {
    searchParams.set("peligro", hazardCode);
  }
  if (regionCode) {
    searchParams.set("region", regionCode);
  }
  const search = searchParams.toString();
  return search === "" ? "" : `?${search}`;
}
