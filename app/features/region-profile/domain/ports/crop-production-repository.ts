import type { CropProduction } from "../entities/crop-production";

export interface CropProductionRepository {
  fetchCropProduction(): Promise<readonly CropProduction[]>;
}
