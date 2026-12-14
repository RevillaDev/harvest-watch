// @vitest-environment node
import { describe, expect, it } from "vitest";

import { InvalidSourcePayloadError } from "~/shared/infrastructure/errors/invalid-source-payload-error";

import { createRecordedCropProductionRepository } from "./recorded-crop-production-repository.server";

const LEMON_PIURA = {
  departmentCode: "20",
  cropName: "Limón",
  cropType: "Fruta",
  campaign: "2025",
  departmentProductionTonnes: 120,
  nationalProductionTonnes: 300,
  harvestMonths: [12, 1, 2],
  dataUpdatedOn: "2026-11-30",
  dashboardUrl: "https://siea.midagri.gob.pe/portal/example",
  transcribedOn: "2026-12-14",
};

describe("createRecordedCropProductionRepository", () => {
  it("reads the transcribed SIEA entries", async () => {
    const repository = createRecordedCropProductionRepository({
      record: { entries: [LEMON_PIURA] },
    });

    expect(await repository.fetchCropProduction()).toEqual([
      {
        ...LEMON_PIURA,
        dataUpdatedOn: { year: 2026, month: 11, day: 30 },
        transcribedOn: { year: 2026, month: 12, day: 14 },
      },
    ]);
  });

  it("accepts the empty record", async () => {
    const repository = createRecordedCropProductionRepository({ record: { entries: [] } });

    expect(await repository.fetchCropProduction()).toEqual([]);
  });

  it("rejects an entry whose department produces more than the country", async () => {
    const repository = createRecordedCropProductionRepository({
      record: { entries: [{ ...LEMON_PIURA, departmentProductionTonnes: 301 }] },
    });

    await expect(repository.fetchCropProduction()).rejects.toThrow(InvalidSourcePayloadError);
  });

  it("rejects a month outside 1–12", async () => {
    const repository = createRecordedCropProductionRepository({
      record: { entries: [{ ...LEMON_PIURA, harvestMonths: [13] }] },
    });

    await expect(repository.fetchCropProduction()).rejects.toThrow(InvalidSourcePayloadError);
  });
});
