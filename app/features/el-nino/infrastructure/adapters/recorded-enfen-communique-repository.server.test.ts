// @vitest-environment node
import { describe, expect, it } from "vitest";

import { InvalidSourcePayloadError } from "~/shared/infrastructure/errors/invalid-source-payload-error";

import { createRecordedEnfenCommuniqueRepository } from "./recorded-enfen-communique-repository.server";

const COMMUNIQUE_20 = {
  number: 20,
  year: 2026,
  publishedOn: "2026-11-16",
  alertStatus: "alerta-el-nino-costero",
  magnitudeOutlook: [{ from: "2026-11", until: "2027-02", magnitude: "fuerte" }],
  nextCommuniqueOn: "2026-11-30",
  documentUrl: "https://enfen.imarpe.gob.pe/download/comunicado-oficial-enfen-n-20-2026/",
  transcribedOn: "2026-11-17",
};

const COMMUNIQUE_21 = {
  number: 21,
  year: 2026,
  publishedOn: "2026-11-30",
  alertStatus: "alerta-el-nino-costero",
  magnitudeOutlook: [
    { from: "2026-12", until: "2027-02", magnitude: "extraordinaria" },
    { from: "2027-03", until: "2027-05", magnitude: "fuerte" },
  ],
  nextCommuniqueOn: "2026-12-14",
  documentUrl: "https://enfen.imarpe.gob.pe/download/comunicado-oficial-enfen-n-21-2026-2/",
  transcribedOn: "2026-12-13",
};

describe("createRecordedEnfenCommuniqueRepository", () => {
  it("returns the communiqué with the highest year and number, whatever the order of the file", async () => {
    const repository = createRecordedEnfenCommuniqueRepository({
      records: { communiques: [COMMUNIQUE_21, COMMUNIQUE_20] },
    });

    const recorded = await repository.fetchLatestCommunique();

    expect(recorded?.communique).toEqual({
      number: 21,
      year: 2026,
      publishedOn: { year: 2026, month: 11, day: 30 },
      alertStatus: "alerta-el-nino-costero",
      magnitudeOutlook: [
        {
          from: { year: 2026, month: 12 },
          until: { year: 2027, month: 2 },
          magnitude: "extraordinaria",
        },
        {
          from: { year: 2027, month: 3 },
          until: { year: 2027, month: 5 },
          magnitude: "fuerte",
        },
      ],
      nextCommuniqueOn: { year: 2026, month: 12, day: 14 },
      documentUrl: "https://enfen.imarpe.gob.pe/download/comunicado-oficial-enfen-n-21-2026-2/",
    });
  });

  it("names the communiqué as the source, dated when it was published and transcribed", async () => {
    const repository = createRecordedEnfenCommuniqueRepository({
      records: { communiques: [COMMUNIQUE_20, COMMUNIQUE_21] },
    });

    const recorded = await repository.fetchLatestCommunique();

    expect(recorded?.provenance).toEqual({
      source: "ENFEN, Comunicado Oficial N.° 21-2026",
      observedAt: { year: 2026, month: 11, day: 30 },
      retrievedAt: { year: 2026, month: 12, day: 13 },
      kind: "official",
    });
  });

  it("returns nothing while no communiqué has been recorded", async () => {
    const repository = createRecordedEnfenCommuniqueRepository({ records: { communiques: [] } });

    expect(await repository.fetchLatestCommunique()).toBeNull();
  });

  it("accepts a communiqué that does not announce the next one", async () => {
    const repository = createRecordedEnfenCommuniqueRepository({
      records: { communiques: [{ ...COMMUNIQUE_21, nextCommuniqueOn: null }] },
    });

    expect((await repository.fetchLatestCommunique())?.communique.nextCommuniqueOn).toBeNull();
  });

  it.each([
    ["an unknown alert status", { ...COMMUNIQUE_21, alertStatus: "alerta-naranja" }],
    [
      "an unknown magnitude",
      {
        ...COMMUNIQUE_21,
        magnitudeOutlook: [{ from: "2026-12", until: "2027-02", magnitude: "muy-fuerte" }],
      },
    ],
    [
      "a period that ends before it starts",
      {
        ...COMMUNIQUE_21,
        magnitudeOutlook: [{ from: "2027-02", until: "2026-12", magnitude: "fuerte" }],
      },
    ],
    ["an impossible date", { ...COMMUNIQUE_21, publishedOn: "2026-11-31" }],
    ["a transcription before publication", { ...COMMUNIQUE_21, transcribedOn: "2026-11-29" }],
    ["a document that is not a web address", { ...COMMUNIQUE_21, documentUrl: "comunicado.pdf" }],
    ["a missing number", { ...COMMUNIQUE_21, number: undefined }],
  ])("rejects the record when a communiqué has %s", async (_problem, communique) => {
    const repository = createRecordedEnfenCommuniqueRepository({
      records: { communiques: [communique] },
    });

    await expect(repository.fetchLatestCommunique()).rejects.toBeInstanceOf(
      InvalidSourcePayloadError,
    );
  });
});
