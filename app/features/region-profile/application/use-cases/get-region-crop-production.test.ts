import { describe, expect, it } from "vitest";

import type { CropProduction } from "../../domain/entities/crop-production";
import { makeGetRegionCropProduction } from "./get-region-crop-production";

function crop(overrides: Partial<CropProduction>): CropProduction {
  return {
    departmentCode: "20",
    cropName: "Limón",
    cropType: "Fruta",
    campaign: "2025",
    departmentProductionTonnes: 120,
    nationalProductionTonnes: 300,
    harvestMonths: [12, 1, 2],
    dataUpdatedOn: { year: 2026, month: 11, day: 30 },
    dashboardUrl: "https://siea.midagri.gob.pe/portal/example",
    transcribedOn: { year: 2026, month: 12, day: 14 },
    ...overrides,
  };
}

const RECORDED = [
  crop({}),
  crop({
    cropName: "Arroz",
    cropType: "Cereal",
    departmentProductionTonnes: 50,
    nationalProductionTonnes: 1000,
    dataUpdatedOn: { year: 2026, month: 10, day: 31 },
  }),
  crop({ departmentCode: "15", cropName: "Papa" }),
];

describe("getRegionCropProduction", () => {
  it("gives the crops of the region with their share of the national production, largest first", async () => {
    const getRegionCropProduction = makeGetRegionCropProduction({
      cropProductionRepository: { fetchCropProduction: async () => RECORDED },
    });

    const result = await getRegionCropProduction({ departmentCode: "20" });

    if (result.status !== "available") throw new Error("expected crops");
    expect(
      result.data.crops.map((entry) => [entry.cropName, entry.nationalSharePercentage]),
    ).toEqual([
      ["Limón", 40],
      ["Arroz", 5],
    ]);
    expect(result.data.crops[0].harvestMonths).toEqual([12, 1, 2]);
    expect(result.data.provenance).toEqual({
      source: "MIDAGRI, SIEA",
      observedAt: { year: 2026, month: 10, day: 31 },
      retrievedAt: { year: 2026, month: 12, day: 14 },
      kind: "calculated",
    });
  });

  it("says nothing was recorded for a region without entries, and is unavailable on a bad record", async () => {
    const recorded = makeGetRegionCropProduction({
      cropProductionRepository: { fetchCropProduction: async () => RECORDED },
    });
    const broken = makeGetRegionCropProduction({
      cropProductionRepository: {
        fetchCropProduction: async () => {
          throw new Error("invalid");
        },
      },
    });

    expect(await recorded({ departmentCode: "01" })).toEqual({ status: "not-recorded" });
    expect(await broken({ departmentCode: "20" })).toEqual({ status: "unavailable" });
  });
});
