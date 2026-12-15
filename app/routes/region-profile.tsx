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
  getRegionPlaces,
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
  const searchParams = new URL(request.url).searchParams;
  const region = findProfileRegion(searchParams.get("region"));
  const places = await getRegionPlaces({
    departmentCode: region.code,
    provinceCode: searchParams.get("provincia"),
    districtCode: searchParams.get("distrito"),
  });
  const [rainfall, forecast, temperatures, regionEmergencies, pricesScreen, cropProduction] =
    await Promise.all([
      getDepartmentRainfall(),
      getDepartmentForecast(),
      getDepartmentTemperatures(),
      getRegionEmergencies({ areaCode: places.areaCode }),
      getPricesScreen({ regionCode: region.priceRegionCode, foodCode: null, marketLevel: null }),
      getRegionCropProduction({ departmentCode: region.code }),
    ]);
  return {
    region,
    regions: getProfileRegions(),
    places,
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
      places={loaderData.places}
      rainfall={loaderData.rainfall}
      forecast={loaderData.forecast}
      temperatures={loaderData.temperatures}
      regionEmergencies={loaderData.regionEmergencies}
      pricesScreen={loaderData.pricesScreen}
      cropProduction={loaderData.cropProduction}
    />
  );
}
