export type PriceRiskLevel = "very-high" | "high" | "watch" | "stable";

const PRICE_RISK_THRESHOLDS: readonly (readonly [number, PriceRiskLevel])[] = [
  [50, "very-high"],
  [20, "high"],
  [5, "watch"],
];

export function classifyPriceRisk(variationPercentage: number): PriceRiskLevel {
  return (
    PRICE_RISK_THRESHOLDS.find(([threshold]) => variationPercentage >= threshold)?.[1] ?? "stable"
  );
}
