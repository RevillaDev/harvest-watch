import { AffectedZonesPage } from "~/features/emergencies";
import { getAffectedZones, getDataDownloadedAt } from "~/features/emergencies/composition.server";

import type { Route } from "./+types/affected-zones";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Zonas afectadas · Monitor El Niño Perú" },
    {
      name: "description",
      content:
        "Emergencias registradas por INDECI en cada región del Perú: peligros, personas damnificadas y hectáreas de cultivo dañadas.",
    },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const searchParams = new URL(request.url).searchParams;
  return {
    affectedZones: await getAffectedZones({
      periodCode: searchParams.get("periodo"),
      hazardCode: searchParams.get("peligro"),
      regionCode: searchParams.get("region"),
    }),
    dataDownloadedAt: getDataDownloadedAt(),
  };
}

export default function AffectedZones({ loaderData }: Route.ComponentProps) {
  return <AffectedZonesPage affectedZones={loaderData.affectedZones} />;
}
