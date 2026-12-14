import { describe, expect, it } from "vitest";

import { PROFILE_REGIONS, resolveProfileRegion } from "./profile-region";

describe("resolveProfileRegion", () => {
  it("finds a department by its UBIGEO code, with its SISAP price region", () => {
    expect(resolveProfileRegion("20")).toEqual({
      code: "20",
      name: "Piura",
      priceRegionCode: "200000",
    });
    expect(PROFILE_REGIONS).toHaveLength(25);
  });

  it("answers for Lima when the code is missing or unknown", () => {
    expect(resolveProfileRegion(null).name).toBe("Lima");
    expect(resolveProfileRegion("99").name).toBe("Lima");
  });
});
