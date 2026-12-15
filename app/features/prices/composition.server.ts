import { createSystemClock } from "~/shared/infrastructure/clock/system-clock.server";
import { createCachedHttpClient } from "~/shared/infrastructure/http/cached-http-client";
import { createFetchHttpClient } from "~/shared/infrastructure/http/fetch-http-client.server";

import { makeGetFoodPricesAcrossRegions } from "./application/use-cases/get-food-prices-across-regions";
import { makeGetFishPrices } from "./application/use-cases/get-fish-prices";
import { makeGetLemonRiseInLimaAndPiura } from "./application/use-cases/get-lemon-rise-in-lima-and-piura";
import { makeGetLimaYearlyHighNews } from "./application/use-cases/get-lima-yearly-high-news";
import { makeGetLimaWholesalePrices } from "./application/use-cases/get-lima-wholesale-prices";
import { makeGetLimaInflation } from "./application/use-cases/get-lima-inflation";
import { makeGetNationalPriceRisks } from "./application/use-cases/get-national-price-risks";
import { makeGetPricesCsv } from "./application/use-cases/get-prices-csv";
import { makeGetPricesPage } from "./application/use-cases/get-prices-page";
import { makeGetPricesScreen } from "./application/use-cases/get-prices-screen";
import { makeGetRegionalPrices } from "./application/use-cases/get-regional-prices";
import { createBcrpLimaConsumerPriceRepository } from "./infrastructure/adapters/bcrp-lima-consumer-price-repository.server";
import { DEPARTMENT_PRICE_REGION_CODES } from "./domain/value-objects/price-region";
import { createFrutidataLimaWholesalePriceRepository } from "./infrastructure/adapters/frutidata-lima-wholesale-price-repository.server";
import { createRecordedFishPriceRepository } from "./infrastructure/adapters/recorded-fish-price-repository.server";
import { createSisapRegionalPriceRepository } from "./infrastructure/adapters/sisap-regional-price-repository.server";
import fishPriceRecord from "./infrastructure/records/fish-prices.json";

const clock = createSystemClock();
const SOURCE_FILES_TIME_TO_LIVE_IN_MILLISECONDS = 24 * 60 * 60 * 1000;
// SISAP dropped most requests when asked 5 regions at a time (2026-12-14); one at a time takes ~0.2 s each.
const SISAP_REGIONS_AT_A_TIME = 1;

const httpClient = createCachedHttpClient({
  httpClient: createFetchHttpClient(),
  timeToLiveInMilliseconds: SOURCE_FILES_TIME_TO_LIVE_IN_MILLISECONDS,
  now: Date.now,
});

const getRegionalPrices = makeGetRegionalPrices({
  regionalPriceRepository: createSisapRegionalPriceRepository({ httpClient }),
});

const getPricesScreenAsOf = makeGetPricesScreen({ getRegionalPrices });

const getNationalPriceRisksAsOf = makeGetNationalPriceRisks({
  getRegionalPrices,
  regionCodes: DEPARTMENT_PRICE_REGION_CODES,
  regionsAtATime: SISAP_REGIONS_AT_A_TIME,
});

export const getFishPrices = makeGetFishPrices({
  fishPriceRepository: createRecordedFishPriceRepository({ record: fishPriceRecord }),
});

export function getNationalPriceRisks({ departmentCode }: { departmentCode: string | null }) {
  return getNationalPriceRisksAsOf({ today: clock.today(), departmentCode });
}

const getPricesPageAsOf = makeGetPricesPage({
  getPricesScreen: getPricesScreenAsOf,
  getFoodPricesAcrossRegions: makeGetFoodPricesAcrossRegions({
    getRegionalPrices,
    regionCodes: DEPARTMENT_PRICE_REGION_CODES,
    regionsAtATime: SISAP_REGIONS_AT_A_TIME,
  }),
});

const getPricesCsvAsOf = makeGetPricesCsv({ getPricesPage: getPricesPageAsOf });

export function getPricesCsv(searchFilters: {
  regionCode: string | null;
  foodCode: string | null;
  marketLevel: string | null;
}) {
  return getPricesCsvAsOf({ ...searchFilters, today: clock.today() });
}

export function getPricesPage(searchFilters: {
  regionCode: string | null;
  foodCode: string | null;
  marketLevel: string | null;
}) {
  return getPricesPageAsOf({ ...searchFilters, today: clock.today() });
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

const getLemonRiseInLimaAndPiuraAsOf = makeGetLemonRiseInLimaAndPiura({ getRegionalPrices });

export function getLemonRiseInLimaAndPiura() {
  return getLemonRiseInLimaAndPiuraAsOf({ today: clock.today() });
}

export function getLimaInflation() {
  return getLimaInflationAsOf({ today: clock.today() });
}

export const getLimaWholesalePrices = makeGetLimaWholesalePrices({
  limaWholesaleDailyPriceRepository: createFrutidataLimaWholesalePriceRepository({
    httpClient,
    clock,
  }),
});

export const getLimaYearlyHighNews = makeGetLimaYearlyHighNews({ getLimaWholesalePrices });

export function getPricesDataDownloadedAt() {
  return httpClient.oldestFreshDownloadTime();
}

export function getLimaInflationDataDownloadedAt() {
  return bcrpHttpClient.oldestFreshDownloadTime();
}
