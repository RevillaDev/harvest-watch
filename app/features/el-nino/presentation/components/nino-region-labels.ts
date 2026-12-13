import type { LatestOceanAnomalies } from "../../application/use-cases/get-latest-ocean-anomalies";

type NinoRegion = LatestOceanAnomalies["regions"][number]["region"];

type NinoRegionLabel = Readonly<{
  name: string;
  area: string;
  lineClassName: string;
  swatchClassName: string;
}>;

export const NINO_REGION_LABELS: Record<NinoRegion, NinoRegionLabel> = {
  "nino-1-2": {
    name: "Niño 1+2",
    area: "Frente a la costa norte del Perú y Ecuador",
    lineClassName: "stroke-chart-2",
    swatchClassName: "bg-chart-2",
  },
  "nino-3-4": {
    name: "Niño 3.4",
    area: "Pacífico ecuatorial central",
    lineClassName: "stroke-chart-1",
    swatchClassName: "bg-chart-1",
  },
};
