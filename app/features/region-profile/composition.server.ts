import { PROFILE_REGIONS, resolveProfileRegion } from "./domain/value-objects/profile-region";

export function getProfileRegions() {
  return PROFILE_REGIONS;
}

export function findProfileRegion(code: string | null) {
  return resolveProfileRegion(code);
}
