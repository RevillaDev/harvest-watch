import { getPricesCsv } from "~/features/prices/composition.server";

import type { Route } from "./+types/prices-csv";

export async function loader({ request }: Route.LoaderArgs) {
  const searchParams = new URL(request.url).searchParams;
  const pricesCsv = await getPricesCsv({
    regionCode: searchParams.get("region"),
    foodCode: searchParams.get("alimento"),
    marketLevel: searchParams.get("precio"),
  });

  if (!pricesCsv) {
    return new Response(
      "No pudimos obtener los precios de SISAP. Vuelve a intentarlo en unos minutos.",
      {
        status: 503,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      },
    );
  }

  return new Response(pricesCsv.content, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${pricesCsv.fileName}"`,
    },
  });
}
