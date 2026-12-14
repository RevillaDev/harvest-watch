import { describe, expect, it } from "vitest";

import { HAZARD_TYPES, isOfHazardType, resolveHazardType } from "./hazard-type";

function hazardType(code: string) {
  const type = resolveHazardType(code);
  if (!type) {
    throw new Error(`unknown hazard type ${code}`);
  }
  return type;
}

describe("hazard types", () => {
  it("offers the hazard types of the design, in its order", () => {
    expect(HAZARD_TYPES.map(({ code, label }) => [code, label])).toEqual([
      ["lluvias-intensas", "Lluvias intensas"],
      ["inundacion", "Inundación"],
      ["huaico", "Huaico"],
      ["deslizamiento", "Deslizamiento"],
      ["sequia", "Sequía"],
      ["helada", "Helada"],
    ]);
  });

  it("knows no hazard type for an unknown or missing code", () => {
    expect(resolveHazardType("sismo")).toBeNull();
    expect(resolveHazardType(null)).toBeNull();
  });

  it("groups every INDECI flood type under Inundación", () => {
    const flood = hazardType("inundacion");

    expect(isOfHazardType("Inundación por desborde de rio", flood)).toBe(true);
    expect(
      isOfHazardType("Inundación por saturación del suelo para drenaje (pluvial)", flood),
    ).toBe(true);
    expect(isOfHazardType("Lluvias intensas", flood)).toBe(false);
  });

  it("matches exactly one INDECI type for the other options", () => {
    expect(isOfHazardType("Helada", hazardType("helada"))).toBe(true);
    expect(isOfHazardType("Descenso de temperatura", hazardType("helada"))).toBe(false);
    expect(isOfHazardType("Sequía", hazardType("sequia"))).toBe(true);
    expect(isOfHazardType("Déficit hídrico", hazardType("sequia"))).toBe(false);
    expect(isOfHazardType("Lluvias intensas", hazardType("lluvias-intensas"))).toBe(true);
  });
});
