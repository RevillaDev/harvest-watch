import {
  getDataDownloadedAt as getElNinoDataDownloadedAt,
  getOceanKeyFigures,
} from "~/features/el-nino/composition.server";
import { NationalDashboardPage } from "~/features/national-dashboard";
import {
  getLimaInflation,
  getLimaInflationDataDownloadedAt,
} from "~/features/prices/composition.server";
import {
  getDepartmentRainfall,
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

export async function loader() {
  const [oceanKeyFigures, limaInflation, rainfall] = await Promise.all([
    getOceanKeyFigures(),
    getLimaInflation(),
    getDepartmentRainfall(),
  ]);
  return {
    oceanKeyFigures,
    limaInflation,
    rainfall,
    dataDownloadedAt: findEarliestMoment([
      getElNinoDataDownloadedAt(),
      getLimaInflationDataDownloadedAt(),
      getRainfallDataDownloadedAt(),
    ]),
  };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  return (
    <NationalDashboardPage
      oceanKeyFigures={loaderData.oceanKeyFigures}
      limaInflation={loaderData.limaInflation}
      rainfall={loaderData.rainfall}
    />
  );
}
