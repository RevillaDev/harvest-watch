import type { RiverAlert } from "../entities/river-alert";

export interface RiverAlertRepository {
  fetchRiverAlerts(): Promise<readonly RiverAlert[]>;
}
