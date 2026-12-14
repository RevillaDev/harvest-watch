import { SourceTag } from "~/shared/ui/molecules/SourceTag";

import type { DepartmentRainfall } from "../../../application/use-cases/get-department-rainfall";

type RainfallAverageSourceTagProps = Pick<DepartmentRainfall, "normalPeriod" | "normalProvenance">;

export function RainfallAverageSourceTag({
  normalPeriod,
  normalProvenance,
}: RainfallAverageSourceTagProps) {
  return (
    <SourceTag
      source={normalProvenance.source}
      dateLabel={`${normalPeriod.firstYear}–${normalPeriod.lastYear}`}
      kind={normalProvenance.kind}
    />
  );
}
