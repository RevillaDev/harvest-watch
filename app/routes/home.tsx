import { getOceanKeyFigures } from "~/features/el-nino/composition.server";
import { NationalDashboardPage } from "~/features/national-dashboard";

import type { Route } from "./+types/home";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Panel nacional · Harvest Watch" },
    {
      name: "description",
      content:
        "Cómo afectan El Niño, el clima y las emergencias a los cultivos y al precio de los alimentos en cada región del Perú.",
    },
  ];
}

export async function loader() {
  return { oceanKeyFigures: await getOceanKeyFigures() };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  return <NationalDashboardPage oceanKeyFigures={loaderData.oceanKeyFigures} />;
}
