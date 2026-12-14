export type OniStrength =
  | "la-nina"
  | "neutral"
  | "weak-el-nino"
  | "moderate-el-nino"
  | "strong-el-nino"
  | "very-strong-el-nino";

const EL_NINO_STRENGTH_THRESHOLDS: readonly (readonly [number, OniStrength])[] = [
  [2.0, "very-strong-el-nino"],
  [1.5, "strong-el-nino"],
  [1.0, "moderate-el-nino"],
  [0.5, "weak-el-nino"],
];

const LA_NINA_THRESHOLD_CELSIUS = -0.5;

export function classifyOniStrength(anomalyCelsius: number): OniStrength {
  if (anomalyCelsius <= LA_NINA_THRESHOLD_CELSIUS) {
    return "la-nina";
  }
  return (
    EL_NINO_STRENGTH_THRESHOLDS.find(([threshold]) => anomalyCelsius >= threshold)?.[1] ?? "neutral"
  );
}
