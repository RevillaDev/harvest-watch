import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";

import type { NinoRegion } from "../value-objects/nino-region";

export type WeeklySeaSurfaceAnomaly = Readonly<{
  region: NinoRegion;
  weekCenter: CalendarDate;
  temperatureCelsius: number;
  anomalyCelsius: number;
}>;
