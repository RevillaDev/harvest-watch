import { describe, expect, it } from "vitest";

import { REGION_SEARCH_ENTRIES } from "./region-search-entries";

describe("REGION_SEARCH_ENTRIES", () => {
  it("leads each of the 25 departments to its ficha regional", () => {
    expect(REGION_SEARCH_ENTRIES).toHaveLength(25);
    expect(REGION_SEARCH_ENTRIES).toContainEqual({
      label: "Piura",
      category: "Región",
      href: "/ficha-regional?region=20",
    });
  });
});
