import { PROFILE_REGIONS } from "../domain/value-objects/profile-region";

export const REGION_SEARCH_ENTRIES = PROFILE_REGIONS.map((region) => ({
  label: region.name,
  category: "Región",
  href: `/ficha-regional?region=${region.code}`,
}));
