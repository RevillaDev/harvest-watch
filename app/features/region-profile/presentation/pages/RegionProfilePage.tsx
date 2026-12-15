import {
  MostAffectedDistrictsTable,
  type RegionEmergenciesBlock,
  RegionEmergencyTiles,
} from "~/features/emergencies";
import { type PricesScreen, RegionalPriceTable } from "~/features/prices";
import {
  type DepartmentForecastBlock,
  DailyRainfallChart,
  DailyTemperatureChart,
  type DepartmentTemperaturesBlock,
  type DepartmentRainfallBlock,
  ForecastStrip,
  RegionWeatherTiles,
} from "~/features/weather";
import { formatDecimal } from "~/shared/lib/format-decimal";
import { PageHeading } from "~/shared/ui/molecules/PageHeading";
import { UnavailableDataNotice } from "~/shared/ui/molecules/UnavailableDataNotice";

import type { RegionCropProductionBlock } from "../../application/use-cases/get-region-crop-production";
import type { RegionPlaces } from "../../application/use-cases/get-region-places";
import { RegionPickerForm } from "../components/molecules/RegionPickerForm";
import { RegionCropProduction } from "../components/organisms/RegionCropProduction";
import { formatPlaceName } from "../../application/format-place-name";

type ProfileRegion = Readonly<{ code: string; name: string; priceRegionCode: string }>;

type RegionProfilePageProps = {
  region: ProfileRegion;
  regions: readonly ProfileRegion[];
  places: RegionPlaces;
  rainfall: DepartmentRainfallBlock;
  forecast: DepartmentForecastBlock;
  temperatures: DepartmentTemperaturesBlock;
  regionEmergencies: RegionEmergenciesBlock;
  pricesScreen: PricesScreen;
  cropProduction: RegionCropProductionBlock;
};

export function RegionProfilePage({
  region,
  regions,
  places,
  rainfall,
  forecast,
  temperatures,
  regionEmergencies,
  pricesScreen,
  cropProduction,
}: RegionProfilePageProps) {
  const { regionalPrices } = pricesScreen;
  const chosenPlaces =
    places.choices.status === "available"
      ? { province: places.choices.data.province, district: places.choices.data.district }
      : { province: null, district: null };
  const breadcrumbPlaces = [region.name, chosenPlaces.province?.name, chosenPlaces.district?.name]
    .filter((name) => name !== undefined)
    .map((name, index) => (index === 0 ? name : formatPlaceName(name)));
  const areaName = chosenPlaces.district
    ? `distrito de ${formatPlaceName(chosenPlaces.district.name)}`
    : chosenPlaces.province
      ? `provincia de ${formatPlaceName(chosenPlaces.province.name)}`
      : undefined;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageHeading
          eyebrow={`Ficha regional · Perú › ${breadcrumbPlaces.join(" › ")}`}
          title={describeRegionRainfall(region, rainfall)}
        >
          <p>
            Clima día a día, emergencias por distrito y cómo se mueven los precios de los alimentos
            en la región.
          </p>
        </PageHeading>
        <RegionPickerForm
          regions={regions}
          selectedRegionCode={region.code}
          placeChoices={places.choices}
        />
      </div>
      <section
        aria-label="Indicadores de la región"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <RegionWeatherTiles departmentCode={region.code} rainfall={rainfall} forecast={forecast} />
        <RegionEmergencyTiles regionEmergencies={regionEmergencies} areaName={areaName} />
      </section>
      <ForecastStrip departmentCode={region.code} forecast={forecast} />
      <DailyRainfallChart departmentCode={region.code} rainfall={rainfall} forecast={forecast} />
      <DailyTemperatureChart
        departmentCode={region.code}
        temperatures={temperatures}
        forecast={forecast}
      />
      {regionalPrices.status === "available" &&
      pricesScreen.region.code === region.priceRegionCode ? (
        <RegionalPriceTable
          regionalPrices={regionalPrices.data}
          marketLevelFilter={null}
          downloadHref={`/precios.csv?region=${region.priceRegionCode}`}
        />
      ) : (
        <UnavailableDataNotice
          title={`Precios en ${region.name}`}
          message="No pudimos obtener los precios de MIDAGRI (SISAP) para esta región. Vuelve a intentarlo en unos minutos."
        />
      )}
      <RegionCropProduction regionName={region.name} cropProduction={cropProduction} />
      <MostAffectedDistrictsTable regionEmergencies={regionEmergencies} areaName={areaName} />
    </div>
  );
}

function describeRegionRainfall(region: ProfileRegion, rainfall: DepartmentRainfallBlock): string {
  const department =
    rainfall.status === "available"
      ? rainfall.data.departments.find((candidate) => candidate.departmentCode === region.code)
      : undefined;
  if (rainfall.status !== "available" || !department || department.rainfallMillimeters === null) {
    return region.name;
  }
  const rain = `${region.name}: ${formatDecimal(department.rainfallMillimeters, 0)} mm de lluvia en 30 días`;
  return department.normalRainfallMillimeters === null
    ? rain
    : `${rain}; el promedio ${rainfall.data.normalPeriod.firstYear}–${rainfall.data.normalPeriod.lastYear} es ${formatDecimal(department.normalRainfallMillimeters, 0)}`;
}
