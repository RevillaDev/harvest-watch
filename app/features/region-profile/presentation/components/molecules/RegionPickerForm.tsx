import { Form } from "react-router";

import { formatShortDate } from "~/shared/lib/format-date";
import { Button } from "~/shared/ui/atoms/button";
import { FilterSelect } from "~/shared/ui/molecules/FilterSelect";
import { SourceTag } from "~/shared/ui/molecules/SourceTag";

import type { RegionPlaces } from "../../../application/use-cases/get-region-places";
import { formatPlaceName } from "../../../application/format-place-name";

type RegionOption = Readonly<{ code: string; name: string }>;

type RegionPickerFormProps = {
  regions: readonly RegionOption[];
  selectedRegionCode: string;
  placeChoices: RegionPlaces["choices"];
};

export function RegionPickerForm({
  regions,
  selectedRegionCode,
  placeChoices,
}: RegionPickerFormProps) {
  return (
    <Form
      method="get"
      role="search"
      aria-label="Elegir región"
      className="flex max-w-xl flex-col gap-2"
    >
      <div className="flex flex-wrap items-end gap-3">
        <FilterSelect label="Región" name="region" defaultValue={selectedRegionCode}>
          {regions.map((region) => (
            <option key={region.code} value={region.code}>
              {region.name}
            </option>
          ))}
        </FilterSelect>
        {placeChoices.status === "available" ? <PlaceSelects choices={placeChoices.data} /> : null}
        <Button type="submit" size="lg">
          Ver región
        </Button>
      </div>
      {placeChoices.status === "available" ? (
        <>
          {placeChoices.data.province === null ? (
            <p className="text-xs text-muted-foreground">
              Elige una provincia y pulsa «Ver región» para ver sus distritos.
            </p>
          ) : null}
          <p className="text-xs text-muted-foreground">
            La provincia y el distrito cambian solo las emergencias de INDECI. El clima es de la
            capital del departamento y los precios, de toda la región.
          </p>
          <SourceTag
            source={placeChoices.data.provenance.source}
            dateLabel={formatShortDate(placeChoices.data.provenance.observedAt)}
            kind={placeChoices.data.provenance.kind}
          />
        </>
      ) : (
        <p className="text-xs text-muted-foreground">
          No pudimos leer la lista de provincias y distritos del INEI.
        </p>
      )}
    </Form>
  );
}

type PlaceChoices = Extract<RegionPlaces["choices"], { status: "available" }>["data"];

function PlaceSelects({ choices }: { choices: PlaceChoices }) {
  const { provinces, province, districts, district } = choices;
  return (
    <>
      <FilterSelect label="Provincia" name="provincia" defaultValue={province?.code ?? ""}>
        <option value="">Todas</option>
        {provinces.map((candidate) => (
          <option key={candidate.code} value={candidate.code}>
            {formatPlaceName(candidate.name)}
          </option>
        ))}
      </FilterSelect>
      <FilterSelect
        label="Distrito"
        name="distrito"
        defaultValue={district?.code ?? ""}
        isDisabled={province === null}
      >
        <option value="">Todos</option>
        {districts.map((candidate) => (
          <option key={candidate.code} value={candidate.code}>
            {formatPlaceName(candidate.name)}
          </option>
        ))}
      </FilterSelect>
    </>
  );
}
