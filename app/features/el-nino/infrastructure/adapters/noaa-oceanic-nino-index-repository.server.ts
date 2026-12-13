import type { Clock } from "~/shared/domain/ports/clock";
import { createDataProvenance } from "~/shared/domain/value-objects/data-provenance";
import type { HttpClient } from "~/shared/infrastructure/http/http-client";

import type { OceanicNinoIndexRepository } from "../../domain/ports/oceanic-nino-index-repository";
import { parseNoaaOceanicNinoIndexText } from "../mappers/noaa-oceanic-nino-index-text";
import { NOAA_CPC_SOURCE } from "../noaa-cpc-source";

export const NOAA_OCEANIC_NINO_INDEX_URL =
  "https://www.cpc.ncep.noaa.gov/data/indices/oni.ascii.txt";

type Dependencies = {
  httpClient: HttpClient;
  clock: Clock;
};

export function createNoaaOceanicNinoIndexRepository({
  httpClient,
  clock,
}: Dependencies): OceanicNinoIndexRepository {
  return {
    async fetchSeasons() {
      const text = await httpClient.getText(NOAA_OCEANIC_NINO_INDEX_URL);
      const { seasons, latestSeasonEnd } = parseNoaaOceanicNinoIndexText(text);
      return {
        seasons,
        provenance: createDataProvenance({
          source: NOAA_CPC_SOURCE,
          observedAt: latestSeasonEnd,
          retrievedAt: clock.today(),
          kind: "official",
        }),
      };
    },
  };
}
