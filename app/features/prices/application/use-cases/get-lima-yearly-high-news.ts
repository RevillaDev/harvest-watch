import type {
  LimaYearlyHighNewsItem,
  NewsSourceBlock,
} from "~/shared/domain/value-objects/news-item";

import type { LimaWholesaleCrop, LimaWholesalePricesBlock } from "./get-lima-wholesale-prices";

const SOURCE_NAME = "MIDAGRI (FrutiData)";
const CROPS: readonly LimaWholesaleCrop[] = ["potato", "lemon"];
const FOOD_NAMES: Record<LimaWholesaleCrop, (varietyName: string) => string> = {
  potato: (varietyName) => `Papa ${varietyName.toLocaleLowerCase("es")}`,
  lemon: (varietyName) => varietyName,
};

type Dependencies = {
  getLimaWholesalePrices: (input: { crop: LimaWholesaleCrop }) => Promise<LimaWholesalePricesBlock>;
};

export function makeGetLimaYearlyHighNews({ getLimaWholesalePrices }: Dependencies) {
  return async function getLimaYearlyHighNews(): Promise<NewsSourceBlock> {
    const blocks = await Promise.all(CROPS.map((crop) => getLimaWholesalePrices({ crop })));
    const items: LimaYearlyHighNewsItem[] = [];
    for (const [index, block] of blocks.entries()) {
      if (block.status === "unavailable") {
        return { status: "unavailable", sourceName: SOURCE_NAME };
      }
      const crop = CROPS[index];
      for (const variety of block.data.varieties) {
        if (variety.highestPrice) {
          items.push({
            type: "lima-yearly-high",
            id: `frutidata-${crop}-${variety.name}`,
            date: variety.highestPrice.date,
            foodName: FOOD_NAMES[crop](variety.name),
            pricePerKilogram: variety.highestPrice.pricePerKilogram,
            provenance: block.data.provenance,
          });
        }
      }
    }
    return { status: "available", sourceName: SOURCE_NAME, items };
  };
}
