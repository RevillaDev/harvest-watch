import { describe, expect, it } from "vitest";

import { toRegionCode } from "./region-code";

describe("toRegionCode", () => {
  it("writes the department name as a plain lowercase code", () => {
    expect(toRegionCode("Cusco")).toBe("cusco");
    expect(toRegionCode("Áncash")).toBe("ancash");
    expect(toRegionCode("Lima Metropolitana")).toBe("lima-metropolitana");
    expect(toRegionCode("Madre de Dios")).toBe("madre-de-dios");
  });
});
