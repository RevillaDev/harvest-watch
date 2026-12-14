import { InvalidSourcePayloadError } from "~/shared/infrastructure/errors/invalid-source-payload-error";

import { DEPARTMENT_CAPITALS } from "../../domain/value-objects/department-capital";

export const LIMA_TIME_ZONE = "America/Lima";

export function capitalCoordinateParameters(): Record<string, string> {
  return {
    latitude: DEPARTMENT_CAPITALS.map((capital) => capital.latitude).join(","),
    longitude: DEPARTMENT_CAPITALS.map((capital) => capital.longitude).join(","),
  };
}

export function parseOpenMeteoJson(source: string, text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    throw new InvalidSourcePayloadError(source, "the answer is not JSON");
  }
}

export function assertOneLocationPerCapital(source: string, locationCount: number): void {
  if (locationCount !== DEPARTMENT_CAPITALS.length) {
    throw new InvalidSourcePayloadError(
      source,
      `expected ${DEPARTMENT_CAPITALS.length} locations, got ${locationCount}`,
    );
  }
}
