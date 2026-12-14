import { Form } from "react-router";

import { Button } from "~/shared/ui/atoms/button";
import { FilterSelect } from "~/shared/ui/molecules/FilterSelect";

type RegionOption = Readonly<{ code: string; name: string }>;

type RegionPickerFormProps = {
  regions: readonly RegionOption[];
  selectedRegionCode: string;
};

export function RegionPickerForm({ regions, selectedRegionCode }: RegionPickerFormProps) {
  return (
    <Form
      method="get"
      role="search"
      aria-label="Elegir región"
      className="flex flex-wrap items-end gap-3"
    >
      <FilterSelect label="Región" name="region" defaultValue={selectedRegionCode}>
        {regions.map((region) => (
          <option key={region.code} value={region.code}>
            {region.name}
          </option>
        ))}
      </FilterSelect>
      <Button type="submit" size="lg">
        Ver región
      </Button>
    </Form>
  );
}
