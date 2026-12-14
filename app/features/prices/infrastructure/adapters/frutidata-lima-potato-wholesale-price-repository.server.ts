import type { Clock } from "~/shared/domain/ports/clock";
import type { HttpClient } from "~/shared/infrastructure/http/http-client";

import type { LimaPotatoWholesalePriceRepository } from "../../domain/ports/lima-potato-wholesale-price-repository";

type Dependencies = {
  httpClient: HttpClient;
  clock: Clock;
};

export function createFrutidataLimaPotatoWholesalePriceRepository({
  httpClient,
}: Dependencies): LimaPotatoWholesalePriceRepository {
  return {
    async fetchDailyPotatoPrices() {
      await httpClient.getText("https://frutidata.agromercado.gob.pe/api/public/cultivos/papa");
      throw new Error("Not implemented");
    },
  };
}
