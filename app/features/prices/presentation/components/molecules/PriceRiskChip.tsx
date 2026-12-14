import { CircleCheck, Eye, TriangleAlert, type LucideIcon } from "lucide-react";

import { cn } from "~/shared/lib/utils";

import type { VarietyPriceRow } from "../../../application/use-cases/get-regional-prices";

type PriceRiskLevel = NonNullable<VarietyPriceRow["riskLevel"]>;

const PRICE_RISK_PRESENTATION: Record<
  PriceRiskLevel,
  Readonly<{ label: string; Icon: LucideIcon; className: string }>
> = {
  "very-high": {
    label: "Muy alto",
    Icon: TriangleAlert,
    className: "bg-status-critical-surface text-status-critical-text",
  },
  high: {
    label: "Alto",
    Icon: TriangleAlert,
    className: "bg-status-serious-surface text-status-serious-text",
  },
  watch: {
    label: "Vigilar",
    Icon: Eye,
    className: "bg-status-warning-surface text-status-warning-text",
  },
  stable: {
    label: "Estable",
    Icon: CircleCheck,
    className: "bg-status-good-surface text-status-good-text",
  },
};

export const PRICE_RISK_RULE =
  "Riesgo de alza según la variación frente al mes anterior: Muy alto desde +50 %, Alto desde +20 %, Vigilar desde +5 % y Estable por debajo. Lo calcula Harvest Watch.";

type PriceRiskChipProps = {
  riskLevel: PriceRiskLevel;
};

export function PriceRiskChip({ riskLevel }: PriceRiskChipProps) {
  const { label, Icon, className } = PRICE_RISK_PRESENTATION[riskLevel];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        className,
      )}
    >
      <Icon aria-hidden="true" className="size-3.5 shrink-0" />
      {label}
    </span>
  );
}
