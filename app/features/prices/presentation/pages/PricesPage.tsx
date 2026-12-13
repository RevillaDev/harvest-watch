import { UnavailableDataNotice } from "~/shared/ui/molecules/UnavailableDataNotice";

import type { PricesScreen } from "../../application/use-cases/get-prices-screen";
import { RegionPicker } from "../components/molecules/RegionPicker";
import { RegionalPriceTable } from "../components/organisms/RegionalPriceTable";

type PricesPageProps = {
  pricesScreen: PricesScreen;
};

export function PricesPage({ pricesScreen }: PricesPageProps) {
  const { region, regions, regionalPrices } = pricesScreen;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex max-w-3xl flex-col gap-2">
          <h1 className="text-3xl font-semibold tracking-tight">Precios de alimentos</h1>
          <p className="text-muted-foreground">
            Precio promedio por kilo de papa, arroz, limón, cebolla, tomate y plátano en los
            mercados de cada región, según MIDAGRI.
          </p>
        </div>
        <RegionPicker regions={regions} selectedRegionCode={region.code} />
      </div>
      {regionalPrices.status === "available" ? (
        <RegionalPriceTable regionalPrices={regionalPrices.data} />
      ) : (
        <UnavailableDataNotice
          title={`Precios en ${region.name}`}
          message="No pudimos obtener los precios de SISAP. Vuelve a intentarlo en unos minutos."
        />
      )}
    </div>
  );
}
