import type { FishPrice } from "../entities/fish-price";

export interface FishPriceRepository {
  fetchFishPrices(): Promise<readonly FishPrice[]>;
}
