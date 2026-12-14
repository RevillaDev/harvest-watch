import { ArrowRight } from "lucide-react";
import { Link } from "react-router";

import { type OceanKeyFigures, OceanKeyFigureTiles } from "~/features/el-nino";
import { type LimaInflationBlock, LimaInflationTile } from "~/features/prices";
import { type DepartmentRainfallBlock, RainfallKeyFigureTile } from "~/features/weather";

type NationalDashboardPageProps = {
  oceanKeyFigures: OceanKeyFigures;
  limaInflation: LimaInflationBlock;
  rainfall: DepartmentRainfallBlock;
};

export function NationalDashboardPage({
  oceanKeyFigures,
  limaInflation,
  rainfall,
}: NationalDashboardPageProps) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex max-w-3xl flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">Panel nacional</h1>
        <p className="text-muted-foreground">
          Qué tan fuerte es El Niño hoy, según la temperatura del mar que mide NOAA, y cuánto suben
          los precios en Lima, según el BCRP.
        </p>
      </div>
      <section aria-label="Indicadores clave" className="flex flex-col gap-3">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <OceanKeyFigureTiles oceanKeyFigures={oceanKeyFigures} />
          <RainfallKeyFigureTile rainfall={rainfall} />
          <LimaInflationTile limaInflation={limaInflation} />
        </div>
        <Link
          to="/el-nino"
          className="inline-flex w-fit items-center gap-1 text-sm font-medium underline underline-offset-4 hover:text-primary"
        >
          Ver El Niño hoy
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </section>
    </div>
  );
}
