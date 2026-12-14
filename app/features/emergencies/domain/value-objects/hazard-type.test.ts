import { describe, expect, it } from "vitest";

import type { HazardCatalogue } from "../entities/emergency-record";
import {
  HAZARD_TYPES,
  isOfHazardType,
  isRecordedInCatalogue,
  resolveHazardType,
} from "./hazard-type";

function hazardType(code: string) {
  const type = resolveHazardType(code);
  if (!type) {
    throw new Error(`unknown hazard type ${code}`);
  }
  return type;
}

function detailed(hazard: string) {
  return { hazard, hazardCatalogue: "detailed" as HazardCatalogue };
}

function grouped(hazard: string) {
  return { hazard, hazardCatalogue: "grouped" as HazardCatalogue };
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

  it("groups every INDECI flood type under Inundación since 2026", () => {
    const flood = hazardType("inundacion");

    expect(isOfHazardType(detailed("Inundación por desborde de rio"), flood)).toBe(true);
    expect(
      isOfHazardType(detailed("Inundación por saturación del suelo para drenaje (pluvial)"), flood),
    ).toBe(true);
    expect(isOfHazardType(detailed("Lluvias intensas"), flood)).toBe(false);
  });

  it("matches exactly one INDECI type for the other options since 2026", () => {
    expect(isOfHazardType(detailed("Helada"), hazardType("helada"))).toBe(true);
    expect(isOfHazardType(detailed("Descenso de temperatura"), hazardType("helada"))).toBe(false);
    expect(isOfHazardType(detailed("Sequía"), hazardType("sequia"))).toBe(true);
    expect(isOfHazardType(detailed("Déficit hídrico"), hazardType("sequia"))).toBe(false);
  });

  it("matches the broad INDECI categories of 2003–2025", () => {
    expect(isOfHazardType(grouped("Lluvia intensa"), hazardType("lluvias-intensas"))).toBe(true);
    expect(isOfHazardType(grouped("Inundacion"), hazardType("inundacion"))).toBe(true);
    expect(isOfHazardType(grouped("Huayco"), hazardType("huaico"))).toBe(true);
    expect(isOfHazardType(grouped("Deslizamiento"), hazardType("deslizamiento"))).toBe(true);
    expect(isOfHazardType(grouped("Sequia"), hazardType("sequia"))).toBe(true);
    expect(isOfHazardType(grouped("Lluvias intensas"), hazardType("lluvias-intensas"))).toBe(false);
  });

  it("has no frost in 2003–2025, where INDECI groups it under low temperatures", () => {
    expect(isRecordedInCatalogue(hazardType("helada"), "grouped")).toBe(false);
    expect(isRecordedInCatalogue(hazardType("helada"), "detailed")).toBe(true);
    expect(isOfHazardType(grouped("Bajas temperaturas"), hazardType("helada"))).toBe(false);
  });
});
