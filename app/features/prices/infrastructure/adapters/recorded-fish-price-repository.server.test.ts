// @vitest-environment node
import { describe, expect, it } from "vitest";

import { InvalidSourcePayloadError } from "~/shared/infrastructure/errors/invalid-source-payload-error";

import { createRecordedFishPriceRepository } from "./recorded-fish-price-repository.server";

const BONITO = {
  species: "Bonito",
  market: "Mercado mayorista pesquero",
  marketLevel: "wholesale",
  pricePerKilogram: 9.5,
  observedOn: "2026-12-12",
  source: "Fuente oficial de ejemplo",
  documentUrl: "https://example.gob.pe/boletin.pdf",
  transcribedOn: "2026-12-14",
};

describe("createRecordedFishPriceRepository", () => {
  it("reads the transcribed fish prices", async () => {
    const repository = createRecordedFishPriceRepository({ record: { entries: [BONITO] } });

    expect(await repository.fetchFishPrices()).toEqual([
      {
        ...BONITO,
        observedOn: { year: 2026, month: 12, day: 12 },
        transcribedOn: { year: 2026, month: 12, day: 14 },
      },
    ]);
  });

  it("accepts the empty record and rejects a price that is not positive", async () => {
    const empty = createRecordedFishPriceRepository({ record: { entries: [] } });
    const invalid = createRecordedFishPriceRepository({
      record: { entries: [{ ...BONITO, pricePerKilogram: 0 }] },
    });

    expect(await empty.fetchFishPrices()).toEqual([]);
    await expect(invalid.fetchFishPrices()).rejects.toThrow(InvalidSourcePayloadError);
  });
});
