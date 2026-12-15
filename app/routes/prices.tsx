import { PricesPage } from "~/features/prices";
import {
  getFishPrices,
  getLimaWholesalePrices,
  getPricesDataDownloadedAt,
  getPricesPage,
} from "~/features/prices/composition.server";

import type { Route } from "./+types/prices";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Precios de alimentos · Monitor El Niño Perú" },
    {
      name: "description",
      content:
        "Precio promedio por kilo de papa, arroz, limón, cebolla, tomate y plátano en cada región, según MIDAGRI SISAP.",
    },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const searchParams = new URL(request.url).searchParams;
  const [pricesScreen, fishPrices, limaPotatoPrices] = await Promise.all([
    getPricesPage({
      regionCode: searchParams.get("region"),
      foodCode: searchParams.get("alimento"),
      marketLevel: searchParams.get("precio"),
    }),
    getFishPrices(),
    getLimaWholesalePrices({ crop: "potato" }),
  ]);
  return {
    pricesScreen,
    fishPrices,
    limaPotatoPrices,
    dataDownloadedAt: getPricesDataDownloadedAt(),
  };
}

export default function Prices({ loaderData }: Route.ComponentProps) {
  return (
    <PricesPage
      pricesScreen={loaderData.pricesScreen}
      fishPrices={loaderData.fishPrices}
      limaPotatoPrices={loaderData.limaPotatoPrices}
    />
  );
}
