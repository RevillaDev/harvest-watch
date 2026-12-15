import {
  getDataDownloadedAt as getElNinoDataDownloadedAt,
  getOceanKeyFigures,
  getRainRiskScenarioNews,
} from "~/features/el-nino/composition.server";
import {
  getDataDownloadedAt as getEmergenciesDataDownloadedAt,
  getDepartmentEmergencies,
} from "~/features/emergencies/composition.server";
import { NationalDashboardPage, readDashboardFilters } from "~/features/national-dashboard";
import { getLatestNews } from "~/features/national-dashboard/composition.server";
import {
  getLimaInflation,
  getLimaInflationDataDownloadedAt,
  getLimaYearlyHighNews,
  getNationalPriceRisks,
  getPricesDataDownloadedAt,
} from "~/features/prices/composition.server";
import {
  getDepartmentForecast,
  getDepartmentRainfall,
  getForecastDataDownloadedAt,
  getRainfallDataDownloadedAt,
} from "~/features/weather/composition.server";
import { findEarliestMoment } from "~/shared/lib/earliest-moment";

import type { Route } from "./+types/home";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Panel nacional · Monitor El Niño Perú" },
    {
      name: "description",
      content:
        "Cómo afectan El Niño, el clima y las emergencias a los cultivos y al precio de los alimentos en cada región del Perú.",
    },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const searchParams = new URL(request.url).searchParams;
  const filters = readDashboardFilters({
    regionSearchValue: searchParams.get("region"),
    periodSearchValue: searchParams.get("fecha"),
  });
  const [
    oceanKeyFigures,
    limaInflation,
    rainfall,
    nationalPriceRisks,
    forecast,
    departmentEmergencies,
    rainRiskScenarioNews,
    limaYearlyHighNews,
  ] = await Promise.all([
    getOceanKeyFigures(),
    getLimaInflation(),
    getDepartmentRainfall(),
    getNationalPriceRisks({ departmentCode: filters.departmentCode }),
    getDepartmentForecast(),
    getDepartmentEmergencies(),
    getRainRiskScenarioNews(),
    getLimaYearlyHighNews(),
  ]);
  return {
    filters,
    oceanKeyFigures,
    limaInflation,
    rainfall,
    nationalPriceRisks,
    forecast,
    departmentEmergencies,
    latestNews: getLatestNews([rainRiskScenarioNews, limaYearlyHighNews]),
    dataDownloadedAt: findEarliestMoment([
      getElNinoDataDownloadedAt(),
      getLimaInflationDataDownloadedAt(),
      getRainfallDataDownloadedAt(),
      getPricesDataDownloadedAt(),
      getForecastDataDownloadedAt(),
      getEmergenciesDataDownloadedAt(),
    ]),
  };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  return (
    <NationalDashboardPage
      filters={loaderData.filters}
      oceanKeyFigures={loaderData.oceanKeyFigures}
      limaInflation={loaderData.limaInflation}
      rainfall={loaderData.rainfall}
      nationalPriceRisks={loaderData.nationalPriceRisks}
      forecast={loaderData.forecast}
      departmentEmergencies={loaderData.departmentEmergencies}
      latestNews={loaderData.latestNews}
    />
  );
}
