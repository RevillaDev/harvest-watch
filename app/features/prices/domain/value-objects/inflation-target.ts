export type InflationTarget = Readonly<{ lowestPercentage: number; highestPercentage: number }>;

export type InflationTargetComparison = "below" | "within" | "above";

export const BCRP_INFLATION_TARGET: InflationTarget = { lowestPercentage: 1, highestPercentage: 3 };

export function compareWithInflationTarget(
  inflationPercentage: number,
  { lowestPercentage, highestPercentage }: InflationTarget = BCRP_INFLATION_TARGET,
): InflationTargetComparison {
  if (inflationPercentage > highestPercentage) {
    return "above";
  }
  return inflationPercentage < lowestPercentage ? "below" : "within";
}
