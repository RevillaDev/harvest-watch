import { describe, expect, it } from "vitest";

import { FOOD_SEARCH_ENTRIES } from "./food-search-entries";

describe("FOOD_SEARCH_ENTRIES", () => {
  it("leads each key food to its prices", () => {
    expect(FOOD_SEARCH_ENTRIES).toHaveLength(6);
    expect(FOOD_SEARCH_ENTRIES).toContainEqual({
      label: "Limón",
      category: "Alimento",
      href: "/precios?alimento=0611",
    });
  });
});
