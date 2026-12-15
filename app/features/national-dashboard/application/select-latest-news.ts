import type { CalendarDate } from "~/shared/domain/value-objects/calendar-date";
import type { NewsItem, NewsSourceBlock } from "~/shared/domain/value-objects/news-item";

export type {
  LimaYearlyHighNewsItem,
  NewsItem,
  NewsSourceBlock,
  RainRiskScenarioNewsItem,
} from "~/shared/domain/value-objects/news-item";

export type LatestNews = Readonly<{
  windowInDays: number;
  items: readonly NewsItem[];
  unavailableSourceNames: readonly string[];
}>;

export function selectLatestNews({
  sources,
  today,
  windowInDays,
  maximumItems,
}: {
  sources: readonly NewsSourceBlock[];
  today: CalendarDate;
  windowInDays: number;
  maximumItems: number;
}): LatestNews {
  throw new Error(
    `Not implemented: ${sources.length} ${today.day} ${windowInDays} ${maximumItems}`,
  );
}
