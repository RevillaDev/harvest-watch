import type { NewsSourceBlock } from "~/shared/domain/value-objects/news-item";

import type { LimaWholesaleCrop, LimaWholesalePricesBlock } from "./get-lima-wholesale-prices";

type Dependencies = {
  getLimaWholesalePrices: (input: { crop: LimaWholesaleCrop }) => Promise<LimaWholesalePricesBlock>;
};

export function makeGetLimaYearlyHighNews({ getLimaWholesalePrices }: Dependencies) {
  return async function getLimaYearlyHighNews(): Promise<NewsSourceBlock> {
    throw new Error(`Not implemented: ${typeof getLimaWholesalePrices}`);
  };
}
