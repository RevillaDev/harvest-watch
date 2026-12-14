import { getDataDownloadedAt, getElNinoToday } from "~/features/el-nino/composition.server";
import { ElNinoTodayPage } from "~/features/el-nino";

import type { Route } from "./+types/el-nino";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "El Niño hoy · Monitor El Niño Perú" },
    {
      name: "description",
      content:
        "Anomalía semanal de la temperatura del mar en las regiones Niño 1+2 y Niño 3.4, según NOAA.",
    },
  ];
}

export async function loader() {
  return { elNinoToday: await getElNinoToday(), dataDownloadedAt: getDataDownloadedAt() };
}

export default function ElNinoToday({ loaderData }: Route.ComponentProps) {
  return <ElNinoTodayPage elNinoToday={loaderData.elNinoToday} />;
}
