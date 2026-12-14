import { AffectedZonesPage } from "~/features/emergencies";
import { getAffectedZones } from "~/features/emergencies/composition.server";

import type { Route } from "./+types/affected-zones";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Zonas afectadas · Harvest Watch" },
    {
      name: "description",
      content:
        "Emergencias registradas por INDECI en cada región del Perú: peligros, personas damnificadas y hectáreas de cultivo dañadas.",
    },
  ];
}

export async function loader() {
  return { affectedZones: await getAffectedZones() };
}

export default function AffectedZones({ loaderData }: Route.ComponentProps) {
  return <AffectedZonesPage affectedZones={loaderData.affectedZones} />;
}
