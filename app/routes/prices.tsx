import { PricesPage } from "~/features/prices";
import { getPricesScreen } from "~/features/prices/composition.server";

import type { Route } from "./+types/prices";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Precios de alimentos · Harvest Watch" },
    {
      name: "description",
      content:
        "Precio promedio por kilo de papa, arroz, limón, cebolla, tomate y plátano en cada región, según MIDAGRI SISAP.",
    },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const regionCode = new URL(request.url).searchParams.get("region");
  return { pricesScreen: await getPricesScreen({ regionCode }) };
}

export default function Prices({ loaderData }: Route.ComponentProps) {
  return <PricesPage pricesScreen={loaderData.pricesScreen} />;
}
