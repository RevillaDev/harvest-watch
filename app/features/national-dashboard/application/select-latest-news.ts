import { type CalendarDate, countDaysBetween } from "~/shared/domain/value-objects/calendar-date";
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
  const items = sources
    .flatMap((source) => (source.status === "available" ? source.items : []))
    .filter((item) => countDaysBetween(item.date, today) < windowInDays)
    .sort((first, second) => countDaysBetween(first.date, second.date))
    .slice(0, maximumItems);

  return {
    windowInDays,
    items,
    unavailableSourceNames: sources
      .filter((source) => source.status === "unavailable")
      .map((source) => source.sourceName),
  };
}
