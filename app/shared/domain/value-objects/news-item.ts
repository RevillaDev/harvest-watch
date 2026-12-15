import type { CalendarDate } from "./calendar-date";
import type { DataProvenance } from "./data-provenance";

export type ScenarioNewsStatus = "valid" | "upcoming" | "expired";

export type RainRiskScenarioNewsItem = Readonly<{
  type: "rain-risk-scenario";
  id: string;
  date: CalendarDate;
  status: ScenarioNewsStatus;
  scope: string;
  validFrom: CalendarDate;
  validUntil: CalendarDate;
  documentNumber: string | null;
  url: string;
  provenance: DataProvenance;
}>;

export type LimaYearlyHighNewsItem = Readonly<{
  type: "lima-yearly-high";
  id: string;
  date: CalendarDate;
  foodName: string;
  pricePerKilogram: number;
  provenance: DataProvenance;
}>;

export type NewsItem = RainRiskScenarioNewsItem | LimaYearlyHighNewsItem;

export type NewsSourceBlock =
  | Readonly<{ status: "available"; sourceName: string; items: readonly NewsItem[] }>
  | Readonly<{ status: "unavailable"; sourceName: string }>;
