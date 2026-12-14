type AffectedZonesSearch = Readonly<{ hazardCode: string | null; regionCode: string | null }>;

export function searchFor({ hazardCode, regionCode }: AffectedZonesSearch): string {
  const searchParams = new URLSearchParams();
  if (hazardCode) {
    searchParams.set("peligro", hazardCode);
  }
  if (regionCode) {
    searchParams.set("region", regionCode);
  }
  const search = searchParams.toString();
  return search === "" ? "" : `?${search}`;
}
