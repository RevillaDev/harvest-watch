import { createSystemClock } from "~/shared/infrastructure/clock/system-clock.server";
import { createCachedHttpClient } from "~/shared/infrastructure/http/cached-http-client";
import { createFetchHttpClient } from "~/shared/infrastructure/http/fetch-http-client.server";

import { makeGetLimaInflation } from "./application/use-cases/get-lima-inflation";
import { makeGetPricesCsv } from "./application/use-cases/get-prices-csv";
import { makeGetPricesScreen } from "./application/use-cases/get-prices-screen";
import { makeGetRegionalPrices } from "./application/use-cases/get-regional-prices";
import { createBcrpLimaConsumerPriceRepository } from "./infrastructure/adapters/bcrp-lima-consumer-price-repository.server";
import { createSisapRegionalPriceRepository } from "./infrastructure/adapters/sisap-regional-price-repository.server";

const clock = createSystemClock();
const SOURCE_FILES_TIME_TO_LIVE_IN_MILLISECONDS = 24 * 60 * 60 * 1000;

const httpClient = createCachedHttpClient({
  httpClient: createFetchHttpClient(),
  timeToLiveInMilliseconds: SOURCE_FILES_TIME_TO_LIVE_IN_MILLISECONDS,
  now: Date.now,
});

const getPricesScreenAsOf = makeGetPricesScreen({
  getRegionalPrices: makeGetRegionalPrices({
    regionalPriceRepository: createSisapRegionalPriceRepository({ httpClient }),
  }),
});

const getPricesCsvAsOf = makeGetPricesCsv({ getPricesScreen: getPricesScreenAsOf });

export function getPricesCsv(searchFilters: {
  regionCode: string | null;
  foodCode: string | null;
  marketLevel: string | null;
}) {
  return getPricesCsvAsOf({ ...searchFilters, today: clock.today() });
}

export function getPricesScreen(searchFilters: {
  regionCode: string | null;
  foodCode: string | null;
  marketLevel: string | null;
}) {
  return getPricesScreenAsOf({ ...searchFilters, today: clock.today() });
}

// The BCRP API appends a PHP notice to its JSON when the User-Agent has no "/" (2026-12-14).
const BCRP_CLIENT_NAME = "HarvestWatch/1.0";

const bcrpHttpClient = createCachedHttpClient({
  httpClient: createFetchHttpClient({ clientName: BCRP_CLIENT_NAME }),
  timeToLiveInMilliseconds: SOURCE_FILES_TIME_TO_LIVE_IN_MILLISECONDS,
  now: Date.now,
});

const getLimaInflationAsOf = makeGetLimaInflation({
  limaConsumerPriceRepository: createBcrpLimaConsumerPriceRepository({
    httpClient: bcrpHttpClient,
    clock,
  }),
});

export function getLimaInflation() {
  return getLimaInflationAsOf({ today: clock.today() });
}

export function getPricesDataDownloadedAt() {
  return httpClient.oldestFreshDownloadTime();
}

export function getLimaInflationDataDownloadedAt() {
  return bcrpHttpClient.oldestFreshDownloadTime();
}
