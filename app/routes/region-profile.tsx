import {
  getDataDownloadedAt as getEmergenciesDataDownloadedAt,
  getRegionEmergencies,
} from "~/features/emergencies/composition.server";
import { getPricesDataDownloadedAt, getPricesScreen } from "~/features/prices/composition.server";
import { RegionProfilePage } from "~/features/region-profile";
import {
  findProfileRegion,
  getProfileRegions,
  getRegionCropProduction,
} from "~/features/region-profile/composition.server";
import {
  getDepartmentForecast,
  getDepartmentTemperatures,
  getDepartmentRainfall,
  getForecastDataDownloadedAt,
  getRainfallDataDownloadedAt,
} from "~/features/weather/composition.server";
import { findEarliestMoment } from "~/shared/lib/earliest-moment";

import type { Route } from "./+types/region-profile";

export function meta({ loaderData }: Route.MetaArgs) {
  return [
    { title: `Ficha regional ${loaderData?.region.name ?? ""} · Monitor El Niño Perú` },
    {
      name: "description",
      content:
        "Lluvia, pronóstico, emergencias por distrito y precios de los alimentos de cada región del Perú.",
    },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const region = findProfileRegion(new URL(request.url).searchParams.get("region"));
  const [rainfall, forecast, temperatures, regionEmergencies, pricesScreen, cropProduction] =
    await Promise.all([
      getDepartmentRainfall(),
      getDepartmentForecast(),
      getDepartmentTemperatures(),
      getRegionEmergencies({ departmentCode: region.code }),
      getPricesScreen({ regionCode: region.priceRegionCode, foodCode: null, marketLevel: null }),
      getRegionCropProduction({ departmentCode: region.code }),
    ]);
  return {
    region,
    regions: getProfileRegions(),
    rainfall,
    forecast,
    temperatures,
    regionEmergencies,
    pricesScreen,
    cropProduction,
    dataDownloadedAt: findEarliestMoment([
      getRainfallDataDownloadedAt(),
      getForecastDataDownloadedAt(),
      getEmergenciesDataDownloadedAt(),
      getPricesDataDownloadedAt(),
    ]),
  };
}

export default function RegionProfile({ loaderData }: Route.ComponentProps) {
  return (
    <RegionProfilePage
      region={loaderData.region}
      regions={loaderData.regions}
      rainfall={loaderData.rainfall}
      forecast={loaderData.forecast}
      temperatures={loaderData.temperatures}
      regionEmergencies={loaderData.regionEmergencies}
      pricesScreen={loaderData.pricesScreen}
      cropProduction={loaderData.cropProduction}
    />
  );
}
