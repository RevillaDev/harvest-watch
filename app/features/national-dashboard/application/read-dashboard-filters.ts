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

const DEFAULT_RAIN_PERIOD: RainPeriod = "next-7-days";
const DEPARTMENT_COUNT = 25;
const DEPARTMENT_CODES: readonly string[] = Array.from({ length: DEPARTMENT_COUNT }, (_, index) =>
  String(index + 1).padStart(2, "0"),
);

export function readDashboardFilters({
  regionSearchValue,
  periodSearchValue,
}: {
  regionSearchValue: string | null;
  periodSearchValue: string | null;
}): DashboardFilters {
  const departmentCode = DEPARTMENT_CODES.find((code) => code === regionSearchValue) ?? null;
  const rainPeriod =
    (Object.keys(RAIN_PERIOD_SEARCH_VALUES) as RainPeriod[]).find(
      (period) => RAIN_PERIOD_SEARCH_VALUES[period] === periodSearchValue,
    ) ?? DEFAULT_RAIN_PERIOD;
  return { departmentCode, rainPeriod };
}
