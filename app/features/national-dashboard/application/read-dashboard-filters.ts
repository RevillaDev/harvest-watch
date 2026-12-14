export type RainPeriod = "today" | "next-7-days" | "last-30-days";

export type DashboardFilters = Readonly<{
  departmentCode: string | null;
  rainPeriod: RainPeriod;
}>;

export const RAIN_PERIOD_SEARCH_VALUES: Readonly<Record<RainPeriod, string>> = {
  today: "hoy",
  "next-7-days": "7-dias",
  "last-30-days": "30-dias",
};

export function readDashboardFilters({
  regionSearchValue,
  periodSearchValue,
}: {
  regionSearchValue: string | null;
  periodSearchValue: string | null;
}): DashboardFilters {
  throw new Error(`Not implemented: ${regionSearchValue} ${periodSearchValue}`);
}
