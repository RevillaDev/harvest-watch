import { ArrowRight } from "lucide-react";
import { Link } from "react-router";

import { type OceanKeyFigures, OceanKeyFigureTiles } from "~/features/el-nino";
import type { DepartmentEmergenciesBlock } from "~/features/emergencies";
import {
  type LimaInflationBlock,
  LimaInflationTile,
  type NationalPriceRisksBlock,
  NationalPriceRiskTable,
} from "~/features/prices";
import {
  type DepartmentForecastBlock,
  type DepartmentRainfallBlock,
  RainfallKeyFigureTile,
} from "~/features/weather";
import { PageHeading } from "~/shared/ui/molecules/PageHeading";

import type { DashboardFilters } from "../../application/read-dashboard-filters";
import type { LatestNews } from "../../application/select-latest-news";
import { DashboardFilterForm } from "../components/molecules/DashboardFilterForm";
import { LatestNewsList } from "../components/organisms/LatestNewsList";
import { RegionTileMap } from "../components/organisms/RegionTileMap";

type NationalDashboardPageProps = {
  filters: DashboardFilters;
  oceanKeyFigures: OceanKeyFigures;
  limaInflation: LimaInflationBlock;
  rainfall: DepartmentRainfallBlock;
  nationalPriceRisks: NationalPriceRisksBlock;
  forecast: DepartmentForecastBlock;
  departmentEmergencies: DepartmentEmergenciesBlock;
  latestNews: LatestNews;
};

export function NationalDashboardPage({
  filters,
  oceanKeyFigures,
  limaInflation,
  rainfall,
  nationalPriceRisks,
  forecast,
  departmentEmergencies,
  latestNews,
}: NationalDashboardPageProps) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeading
        eyebrow="Panel nacional · Perú"
        title="El Niño hoy: dónde llueve, qué se daña y qué sube de precio"
      >
        <p>
          Qué tan fuerte es El Niño según la temperatura del mar, cuánto llueve en cada región y qué
          alimentos suben de precio.
        </p>
      </PageHeading>
      <DashboardFilterForm filters={filters} />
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
      <RegionTileMap
        key={filters.departmentCode ?? "peru"}
        forecast={forecast}
        emergencies={departmentEmergencies}
        rainfall={rainfall}
        rainPeriod={filters.rainPeriod}
        focusedDepartmentCode={filters.departmentCode}
      />
      <LatestNewsList latestNews={latestNews} />
      <NationalPriceRiskTable nationalPriceRisks={nationalPriceRisks} />
    </div>
  );
}
