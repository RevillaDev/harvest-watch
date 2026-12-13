import { useId } from "react";
import { Form } from "react-router";

import { Button } from "~/shared/ui/atoms/button";

type RegionOption = Readonly<{ code: string; name: string }>;

type RegionPickerProps = {
  regions: readonly RegionOption[];
  selectedRegionCode: string;
};

export function RegionPicker({ regions, selectedRegionCode }: RegionPickerProps) {
  const selectId = useId();

  return (
    <Form
      method="get"
      role="search"
      aria-label="Elegir región"
      className="flex flex-wrap items-end gap-3"
    >
      <div className="flex flex-col gap-1.5">
        <label htmlFor={selectId} className="text-sm font-medium">
          Región
        </label>
        <select
          id={selectId}
          name="region"
          defaultValue={selectedRegionCode}
          className="h-9 min-w-48 rounded-lg border border-input bg-background px-2.5 text-sm text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none dark:bg-input/30"
        >
          {regions.map((region) => (
            <option key={region.code} value={region.code}>
              {region.name}
            </option>
          ))}
        </select>
      </div>
      <Button type="submit" size="lg">
        Ver precios
      </Button>
    </Form>
  );
}
