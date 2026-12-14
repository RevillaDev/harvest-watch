import { getAffectedZonesCsv } from "~/features/emergencies/composition.server";

import type { Route } from "./+types/affected-zones-csv";

export async function loader({ request }: Route.LoaderArgs) {
  const searchParams = new URL(request.url).searchParams;
  const affectedZonesCsv = await getAffectedZonesCsv({
    periodCode: searchParams.get("periodo"),
    hazardCode: searchParams.get("peligro"),
    regionCode: searchParams.get("region"),
  });

  if (!affectedZonesCsv) {
    return new Response(
      "No pudimos obtener los datos abiertos de INDECI. Vuelve a intentarlo en unos minutos.",
      {
        status: 503,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      },
    );
  }

  return new Response(affectedZonesCsv.content, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${affectedZonesCsv.fileName}"`,
    },
  });
}
