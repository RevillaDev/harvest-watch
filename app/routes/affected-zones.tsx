import { AffectedZonesPage } from "~/features/emergencies";
import {
  getDataDownloadedAt as getElNinoDataDownloadedAt,
  getRainRiskScenarios,
} from "~/features/el-nino/composition.server";
import { getAffectedZones, getDataDownloadedAt } from "~/features/emergencies/composition.server";
import { findEarliestMoment } from "~/shared/lib/earliest-moment";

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
  const [affectedZones, rainRiskScenarios] = await Promise.all([
    getAffectedZones({
      periodCode: searchParams.get("periodo"),
      hazardCode: searchParams.get("peligro"),
      regionCode: searchParams.get("region"),
    }),
    getRainRiskScenarios(),
  ]);
  return {
    affectedZones,
    rainRiskScenarios,
    dataDownloadedAt: findEarliestMoment([getDataDownloadedAt(), getElNinoDataDownloadedAt()]),
  };
}

export default function AffectedZones({ loaderData }: Route.ComponentProps) {
  return (
    <AffectedZonesPage
      affectedZones={loaderData.affectedZones}
      rainRiskScenarios={loaderData.rainRiskScenarios}
    />
  );
}
