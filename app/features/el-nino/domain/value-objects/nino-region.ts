export const NINO_REGIONS = ["nino-1-2", "nino-3-4"] as const;

export type NinoRegion = (typeof NINO_REGIONS)[number];
