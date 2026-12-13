import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";

import { formatSignedDecimal } from "~/shared/lib/format-decimal";

type PriceVariationProps = {
  percentage: number | null;
};

export function PriceVariation({ percentage }: PriceVariationProps) {
  if (percentage === null) {
    return <span className="text-muted-foreground">Sin dato</span>;
  }

  const roundedPercentage = Math.round(percentage);
  const { Icon, label } =
    roundedPercentage > 0
      ? { Icon: ArrowUpRight, label: "Sube" }
      : roundedPercentage < 0
        ? { Icon: ArrowDownRight, label: "Baja" }
        : { Icon: ArrowRight, label: "Igual" };

  return (
    <span className="inline-flex items-center justify-end gap-1 font-medium tabular-nums">
      <Icon aria-hidden="true" className="size-4 shrink-0" />
      <span className="sr-only">{label} </span>
      {formatSignedDecimal(percentage, 0)} %
    </span>
  );
}
